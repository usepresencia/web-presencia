import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

export interface Conversation {
    id: string;
    clientId: string;
    contactName?: string;
    autoReplyEnabled: boolean;
    status: 'active' | 'archived';
    lastMessageAt: Date;
    createdAt: Date;
    updatedAt: Date;
}

export interface Message {
    id: string;
    conversationId: string;
    content: string;
    sender: 'user' | 'assistant' | 'system';
    intent?: string;
    createdAt: Date;
}

@Injectable()
export class ConversationService implements OnModuleInit {
    private readonly logger = new Logger(ConversationService.name);
    private conversations: Map<string, Conversation> = new Map();
    private messages: Map<string, Message[]> = new Map();
    private readonly dataDir = path.resolve(process.cwd(), 'data');
    private readonly conversationsFile = path.join(this.dataDir, 'conversations.json');
    private readonly messagesFile = path.join(this.dataDir, 'messages.json');

    onModuleInit() {
        this.ensureDataDir();
        this.loadData();
    }

    private ensureDataDir() {
        if (!fs.existsSync(this.dataDir)) {
            fs.mkdirSync(this.dataDir, { recursive: true });
        }
    }

    private loadData() {
        try {
            if (fs.existsSync(this.conversationsFile)) {
                const fileContent = fs.readFileSync(this.conversationsFile, 'utf-8');
                const data = JSON.parse(fileContent) as Array<{
                    clientId: string;
                    lastMessageAt: string;
                    createdAt: string;
                    updatedAt: string;
                    [key: string]: unknown;
                }>;
                data.forEach(c => {
                    this.conversations.set(c.clientId, {
                        ...c,
                        lastMessageAt: new Date(c.lastMessageAt),
                        createdAt: new Date(c.createdAt),
                        updatedAt: new Date(c.updatedAt),
                    } as Conversation);
                });
            }

            if (fs.existsSync(this.messagesFile)) {
                const fileContent = fs.readFileSync(this.messagesFile, 'utf-8');
                const data = JSON.parse(fileContent) as Array<{
                    conversationId: string;
                    createdAt: string;
                    [key: string]: unknown;
                }>;
                data.forEach(m => {
                    const msgs = this.messages.get(m.conversationId) || [];
                    msgs.push({
                        ...m,
                        createdAt: new Date(m.createdAt),
                    } as Message);
                    this.messages.set(m.conversationId, msgs);
                });
            }
            this.logger.log(`Loaded ${this.conversations.size} conversations`);
        } catch (error) {
            this.logger.error('Failed to load conversation data', error);
        }
    }

    private saveData() {
        try {
            const conversationsArray = Array.from(this.conversations.values());
            fs.writeFileSync(this.conversationsFile, JSON.stringify(conversationsArray, null, 2));

            const messagesArray = Array.from(this.messages.values()).flat();
            fs.writeFileSync(this.messagesFile, JSON.stringify(messagesArray, null, 2));
        } catch (error) {
            this.logger.error('Failed to save conversation data', error);
        }
    }

    getOrCreateConversation(clientId: string, contactName?: string): Promise<Conversation> {
        let conversation = this.conversations.get(clientId);

        if (!conversation) {
            conversation = {
                id: uuidv4(),
                clientId,
                contactName,
                autoReplyEnabled: true,
                status: 'active',
                lastMessageAt: new Date(),
                createdAt: new Date(),
                updatedAt: new Date(),
            };
            this.conversations.set(clientId, conversation);
            this.saveData();
        } else if (contactName && conversation.contactName !== contactName) {
            conversation.contactName = contactName;
            conversation.updatedAt = new Date();
            this.saveData();
            this.logger.debug(
                `Updated contact name for ${clientId}: ${conversation.contactName} -> ${contactName}`,
            );
        }

        return Promise.resolve(conversation);
    }

    async updateContactName(conversationId: string, contactName: string): Promise<Conversation> {
        const conversation = await this.getConversation(conversationId);
        if (!conversation) {
            throw new Error('Conversation not found');
        }

        conversation.contactName = contactName;
        conversation.updatedAt = new Date();
        this.saveData();

        return conversation;
    }

    getConversation(id: string): Promise<Conversation | undefined> {
        return Promise.resolve(Array.from(this.conversations.values()).find(c => c.id === id));
    }

    getAllConversations(): Promise<Conversation[]> {
        return Promise.resolve(
            Array.from(this.conversations.values()).sort(
                (a, b) => b.lastMessageAt.getTime() - a.lastMessageAt.getTime(),
            ),
        );
    }

    getMessages(conversationId: string): Promise<Message[]> {
        return Promise.resolve(
            (this.messages.get(conversationId) || []).sort(
                (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
            ),
        );
    }

    addMessage(
        conversationId: string,
        content: string,
        sender: 'user' | 'assistant' | 'system',
        intent?: string,
    ): Promise<Message> {
        this.logger.debug(
            `Adding message: conversationId=${conversationId}, sender=${sender}, contentLength=${content.length}`,
        );

        const message: Message = {
            id: uuidv4(),
            conversationId,
            content,
            sender,
            intent,
            createdAt: new Date(),
        };

        const msgs = this.messages.get(conversationId) || [];
        msgs.push(message);
        this.messages.set(conversationId, msgs);

        const conversation = Array.from(this.conversations.values()).find(
            c => c.id === conversationId,
        );
        if (conversation) {
            conversation.lastMessageAt = new Date();
            conversation.updatedAt = new Date();
            this.saveData();
            this.logger.debug(
                `Message saved successfully: id=${message.id}, conversationId=${conversationId}, sender=${sender}`,
            );
        } else {
            this.logger.warn(`Conversation ${conversationId} not found when saving message`);
        }

        return Promise.resolve(message);
    }

    async toggleAutoReply(conversationId: string, enabled: boolean): Promise<Conversation> {
        const conversation = await this.getConversation(conversationId);
        if (!conversation) {
            throw new Error('Conversation not found');
        }

        conversation.autoReplyEnabled = enabled;
        conversation.updatedAt = new Date();
        this.saveData();

        return conversation;
    }
}
