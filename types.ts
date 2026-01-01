
export enum ResearchPhase {
    IDLE = 'IDLE',
    PROJECT_SETUP = 'PROJECT_SETUP',
    LITERATURE_REVIEW = 'LITERATURE_REVIEW',
    HYPOTHESIS_GENERATION = 'HYPOTHESIS_GENERATION',
    EXPERIMENT_DESIGN = 'EXPERIMENT_DESIGN',
    SIMULATION_EXECUTION = 'SIMULATION_EXECUTION',
    DATA_ANALYSIS = 'DATA_ANALYSIS',
    HYPOTHESIS_REFINEMENT = 'HYPOTHESIS_REFINEMENT',
    REPORT_GENERATION = 'REPORT_GENERATION',
    IP_MANAGEMENT = 'IP_MANAGEMENT',
    GRANT_APPLICATION = 'GRANT_APPLICATION',
    PEER_REVIEW = 'PEER_REVIEW',
    PUBLICATION_STRATEGY = 'PUBLICATION_STRATEGY',
    RISK_ASSESSMENT = 'RISK_ASSESSMENT',
    ECONOMIC_EVALUATION = 'ECONOMIC_EVALUATION',
    COMPLETED = 'COMPLETED',
    FAILED = 'FAILED',
    SELF_CORRECTION = 'SELF_CORRECTION',
    RESOURCE_MANAGEMENT = 'RESOURCE_MANAGEMENT',
}

export interface KeyPair {
    publicKey: string;
    privateKey: string;
}

export interface DigitalIdentity {
    id: string;
    keyPair: KeyPair;
    roles: string[];
    createdAt: string;
}

export interface TokenTransaction {
    id: string;
    senderId: string;
    receiverId: string;
    amount: number;
    tokenType: string;
    timestamp: string;
    status: 'pending' | 'settled' | 'failed' | 'blocked';
    transactionHash: string;
    signedBy: string;
    signature: string;
    purpose: string;
    nonce: number;
}

export interface LogEntry {
    type: 'thought' | 'action' | 'result' | 'error' | 'warning';
    content: string;
    timestamp: string;
}

export interface Hypothesis {
    id: string;
    text: string;
    targetProperty: string;
    predictedEffect: string;
    status: 'proposed' | 'tested' | 'supported' | 'refuted' | 'refined';
    priority: 'high' | 'medium' | 'low';
}

export interface MaterialProperty {
    name: string;
    value: number | string | boolean;
    unit?: string;
    source?: string;
}

export interface Material {
    id: string;
    name: string;
    composition: {
        elements: { [key: string]: number };
        structure?: string;
        dopants?: { [key: string]: number };
    };
    properties: MaterialProperty[];
    discoveryDate: string;
}

export interface Experiment {
    id: string;
    name: string;
    type: string;
    status: 'pending' | 'running' | 'completed' | 'failed';
    results: any;
    costEstimate: number;
}

export interface ResearchProject {
    id: string;
    name: string;
    goal: string;
    status: string;
    startDate: string;
    initialBudget: number;
    currentBudget: number;
}

export interface ResearchReport {
    id: string;
    title: string;
    date: string;
    abstract: string;
    conclusion: string;
}
