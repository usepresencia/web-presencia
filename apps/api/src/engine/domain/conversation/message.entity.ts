import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Conversation } from './conversation.entity';

@Entity('messages')
export class Message {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column()
    content!: string;

    @Column()
    sender!: 'user' | 'assistant' | 'system';

    @Column({ nullable: true })
    intent?: string;

    @ManyToOne(() => Conversation, (conversation: Conversation) => conversation.messages)
    conversation!: Conversation;

    @Column()
    conversationId!: string;

    @CreateDateColumn()
    createdAt!: Date;
}
