
import { DigitalIdentity, KeyPair, TokenTransaction } from '../types';

export class IdentityService {
    private static identities: Map<string, DigitalIdentity> = new Map();

    static generateIdentity(id: string, roles: string[]): DigitalIdentity {
        if (this.identities.has(id)) return this.identities.get(id)!;
        const identity: DigitalIdentity = {
            id,
            keyPair: { publicKey: `PUB-${id}`, privateKey: `PRIV-${id}` },
            roles,
            createdAt: new Date().toISOString()
        };
        this.identities.set(id, identity);
        return identity;
    }

    static sign(signerId: string, data: string): string {
        return `SIG-${signerId}-${btoa(data).substring(0, 16)}`;
    }
}

export class TokenRail {
    private static balances: Map<string, number> = new Map();
    private static transactions: TokenTransaction[] = [];

    static issueTokens(receiverId: string, amount: number, purpose: string): TokenTransaction {
        const balance = this.balances.get(receiverId) || 0;
        this.balances.set(receiverId, balance + amount);
        const tx: TokenTransaction = {
            id: `TXN-${Math.random().toString(36).substring(7)}`,
            senderId: 'SYSTEM',
            receiverId,
            amount,
            tokenType: 'RESEARCH_CREDITS',
            timestamp: new Date().toISOString(),
            status: 'settled',
            transactionHash: 'HASH-' + Math.random().toString(16),
            signedBy: 'SYSTEM',
            signature: 'SIG-SYS',
            purpose,
            nonce: Date.now()
        };
        this.transactions.push(tx);
        return tx;
    }

    static transfer(senderId: string, receiverId: string, amount: number, purpose: string): TokenTransaction {
        const senderBalance = this.balances.get(senderId) || 0;
        if (senderBalance < amount) throw new Error("Insufficient Funds");
        
        this.balances.set(senderId, senderBalance - amount);
        this.balances.set(receiverId, (this.balances.get(receiverId) || 0) + amount);

        const tx: TokenTransaction = {
            id: `TXN-${Math.random().toString(36).substring(7)}`,
            senderId,
            receiverId,
            amount,
            tokenType: 'RESEARCH_CREDITS',
            timestamp: new Date().toISOString(),
            status: 'settled',
            transactionHash: 'HASH-' + Math.random().toString(16),
            signedBy: senderId,
            signature: IdentityService.sign(senderId, purpose),
            purpose,
            nonce: Date.now()
        };
        this.transactions.push(tx);
        return tx;
    }

    static getBalance(id: string): number {
        return this.balances.get(id) || 0;
    }

    static getTransactions(): TokenTransaction[] {
        return [...this.transactions];
    }
}

export class AuditLog {
    private static logs: any[] = [];
    static add(data: any, signedBy: string) {
        this.logs.push({
            data,
            signedBy,
            timestamp: new Date().toISOString(),
            hash: 'AUDIT-' + Math.random().toString(36).substring(7),
            prevHash: this.logs.length > 0 ? this.logs[this.logs.length-1].hash : 'GENESIS'
        });
    }
    static getLogs() { return [...this.logs]; }
}
