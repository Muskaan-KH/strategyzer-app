export const getCanvasAiPrompt = (section: string, canvasName: string, canvasDescription: string) => {
    return `As a Strategyzer business expert, suggest 3-5 key items for the "${section}" section of a Business Model Canvas for a business called "${canvasName}".
    Business Description: ${canvasDescription}
    
    Format the response as a simple list of short, punchy points (max 10 words each). Each point should be a new line. Do not include introductory text or numbers.`;
};

export const getPitchDeckGenerationPrompt = (canvasData: any) => {
    return `Generate content for a 10-slide startup pitch deck based on this Business Model Canvas:
    Name: ${canvasData.name}
    Description: ${canvasData.description}
    Value Propositions: ${JSON.stringify(canvasData.sections.valuePropositions)}
    Customer Segments: ${JSON.stringify(canvasData.sections.customerSegments)}
    Revenue Streams: ${JSON.stringify(canvasData.sections.revenueStreams)}
    
    For each slide, provide a title and 3-4 bullet points.
    Slides:
    1. Title Slide
    2. The Problem
    3. The Solution
    4. Market Opportunity (TAM/SAM/SOM)
    5. Value Proposition
    6. Business Model (How we make money)
    7. Go-to-Market Strategy
    8. Competition
    9. The Team
    10. The Ask
    
    Format the output as JSON.`;
};
