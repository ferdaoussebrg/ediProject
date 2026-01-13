import { GoogleGenerativeAI } from '@google/generative-ai';
import { ValidationError } from './validation-rules';
import { EDISegment } from './edi-parser';

export interface AIAnalysis {
    overallAssessment: string;
    additionalErrors: ValidationError[];
    suggestions: string[];
    orderfulReadiness: 'ready' | 'needs-fixes' | 'major-issues';
}

/**
 * Analyze EDI file using AI for deeper insights
 */
export async function analyzeWithAI(
    transactionType: string,
    segments: EDISegment[],
    existingErrors: ValidationError[],
    apiKey?: string
): Promise<AIAnalysis> {
    // If no API key, return basic analysis
    if (!apiKey) {
        return {
            overallAssessment: 'AI analysis requires an API key. Using rule-based validation only.',
            additionalErrors: [],
            suggestions: generateBasicSuggestions(existingErrors),
            orderfulReadiness: existingErrors.length === 0 ? 'ready' : existingErrors.length <= 3 ? 'needs-fixes' : 'major-issues'
        };
    }

    try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

        const prompt = buildAnalysisPrompt(transactionType, segments, existingErrors);
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        return parseAIResponse(text, existingErrors);
    } catch (error) {
        console.error('AI analysis failed:', error);
        return {
            overallAssessment: 'AI analysis unavailable. Using rule-based validation.',
            additionalErrors: [],
            suggestions: generateBasicSuggestions(existingErrors),
            orderfulReadiness: existingErrors.length === 0 ? 'ready' : existingErrors.length <= 3 ? 'needs-fixes' : 'major-issues'
        };
    }
}

/**
 * Build prompt for AI analysis
 */
function buildAnalysisPrompt(
    transactionType: string,
    segments: EDISegment[],
    existingErrors: ValidationError[]
): string {
    const segmentSummary = segments.map(s => `${s.tag}*${s.elements.join('*')}`).join('\n');

    return `You are an EDI (Electronic Data Interchange) expert specializing in X12 standards and Orderful platform requirements.

Analyze this ${transactionType} transaction for Orderful compatibility:

SEGMENTS:
${segmentSummary}

EXISTING VALIDATION ERRORS:
${existingErrors.length > 0 ? existingErrors.map(e => `- ${e.message}`).join('\n') : 'None detected'}

Please provide:
1. Overall assessment of Orderful readiness (1-2 sentences)
2. Any additional errors or warnings not caught by basic validation
3. Specific suggestions for improvement
4. Readiness level: READY, NEEDS-FIXES, or MAJOR-ISSUES

Format your response as JSON:
{
  "assessment": "your assessment",
  "additionalErrors": [{"severity": "error|warning|info", "message": "description", "suggestion": "how to fix"}],
  "suggestions": ["suggestion 1", "suggestion 2"],
  "readiness": "READY|NEEDS-FIXES|MAJOR-ISSUES"
}`;
}

/**
 * Parse AI response into structured format
 */
function parseAIResponse(text: string, existingErrors: ValidationError[]): AIAnalysis {
    try {
        // Try to extract JSON from response
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);

            return {
                overallAssessment: parsed.assessment || 'Analysis complete',
                additionalErrors: (parsed.additionalErrors || []).map((e: any) => ({
                    severity: e.severity || 'info',
                    message: e.message,
                    suggestion: e.suggestion
                })),
                suggestions: parsed.suggestions || [],
                orderfulReadiness: parsed.readiness?.toLowerCase().replace('-', '-') || 'needs-fixes'
            };
        }
    } catch (e) {
        console.error('Failed to parse AI response:', e);
    }

    // Fallback to basic analysis
    return {
        overallAssessment: text.substring(0, 200) + '...',
        additionalErrors: [],
        suggestions: generateBasicSuggestions(existingErrors),
        orderfulReadiness: existingErrors.length === 0 ? 'ready' : 'needs-fixes'
    };
}

/**
 * Generate basic suggestions based on errors
 */
function generateBasicSuggestions(errors: ValidationError[]): string[] {
    const suggestions: string[] = [];

    if (errors.length === 0) {
        suggestions.push('File structure looks good for Orderful upload');
        suggestions.push('Verify trading partner specific requirements');
    } else {
        const errorCount = errors.filter(e => e.severity === 'error').length;
        const warningCount = errors.filter(e => e.severity === 'warning').length;

        if (errorCount > 0) {
            suggestions.push(`Fix ${errorCount} critical error${errorCount > 1 ? 's' : ''} before uploading`);
        }
        if (warningCount > 0) {
            suggestions.push(`Review ${warningCount} warning${warningCount > 1 ? 's' : ''} for best practices`);
        }

        // Specific suggestions based on error types
        const missingSegments = errors.filter(e => e.message.includes('Missing'));
        if (missingSegments.length > 0) {
            suggestions.push('Add all required segments according to Orderful specifications');
        }

        const dataErrors = errors.filter(e => e.element);
        if (dataErrors.length > 0) {
            suggestions.push('Verify data element formats match X12 standards');
        }
    }

    return suggestions;
}
