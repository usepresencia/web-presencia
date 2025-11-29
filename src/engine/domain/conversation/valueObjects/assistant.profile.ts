export interface AssistantProfile {
    name: string;

    tone: 'Elegant_Warmth' | 'Charismatic' | 'friendly' | 'warm' | 'professional' | 'direct';

    speakingStyle: string;

    toneAdjustmentsByIntent: Record<
        string,
        {
            styleModifier: string;
            temperature: number;
        }
    >;

    intentModes: Record<string, string>;

    salesStrategy: string;

    linguisticTraits: {
        openings: string[];
        fillers: string[];
        empathyMarkers: string[];
        clarificationTactics: string[];
    };
    avoid: string[];
    principles: string[];
    personaBackground: string;
}
