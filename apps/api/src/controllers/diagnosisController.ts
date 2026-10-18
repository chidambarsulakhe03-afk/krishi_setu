import { Response } from 'express';
import { Diagnosis } from '../models/Diagnosis';
import { AIService } from '../services/aiService';
import { AuthRequest } from '../middlewares/auth';

export const screenLeaf = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required to screen crops.' });
      return;
    }

    const { cropName, notes, sampleImageUrl } = req.body;
    let imagePath = '';
    let publicImageUrl = '';

    if (req.file) {
      imagePath = req.file.path;
      publicImageUrl = `/uploads/${req.file.filename}`;
    } else if (sampleImageUrl) {
      publicImageUrl = sampleImageUrl;
      imagePath = ''; // Uses resilient feature extraction
    } else {
      res.status(400).json({
        success: false,
        error: 'Please upload a plant leaf image or provide a valid image reference.'
      });
      return;
    }

    const chosenCrop = cropName || 'Tomato';

    // Call AI pathology screening engine
    const analysis = await AIService.analyzeImage(imagePath, chosenCrop);

    const consultationSuggested = analysis.severity === 'high' || analysis.severity === 'critical';

    const newDiagnosis = new Diagnosis({
      farmerId: req.user._id,
      cropName: analysis.crop_name || chosenCrop,
      imageUrl: publicImageUrl,
      predictedDisease: analysis.predicted_disease,
      confidenceScore: analysis.confidence_score,
      isDiseaseDetected: analysis.is_disease_detected,
      severity: analysis.severity,
      details: {
        diseaseName: analysis.predicted_disease,
        scientificName: analysis.scientific_name,
        crop: analysis.crop_name,
        confidence: analysis.confidence_score,
        severity: analysis.severity,
        symptoms: analysis.symptoms,
        organicRemedies: analysis.organic_remedies,
        recommendedChemicalActions: analysis.recommended_chemical_actions,
        preventiveMeasures: analysis.preventive_measures,
        warningNotice: analysis.warning_notice
      },
      consultationSuggested,
      notes
    });

    await newDiagnosis.save();

    res.status(201).json({
      success: true,
      message: 'Leaf pathology analysis completed.',
      data: {
        diagnosis: newDiagnosis
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getDiagnosisHistory = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: 'Authentication required.' });
      return;
    }

    const history = await Diagnosis.find({ farmerId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: { history } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getDiagnosisById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const diagnosis = await Diagnosis.findById(req.params.id);
    if (!diagnosis) {
      res.status(404).json({ success: false, error: 'Diagnosis record not found.', code: 'NOT_FOUND' });
      return;
    }
    res.status(200).json({ success: true, data: { diagnosis } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
};
