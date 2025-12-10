import {
    Column,
    CreateDateColumn,
    Entity,
    OneToMany,
    PrimaryGeneratedColumn,
    UpdateDateColumn,
} from 'typeorm';
import { Message } from './message.entity';

@Entity('conversations')
export class Conversation {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column({ unique: true })
    clientId!: string; // Phone number or unique identifier

    @Column({ nullable: true })
    contactName?: string;

    @Column({ default: true })
    autoReplyEnabled!: boolean;

    @Column({ default: 'active' })
    status!: 'active' | 'archived';

    @OneToMany(() => Message, (message: Message) => message.conversation)
    messages!: Message[];

    @Column({ nullable: true })
    lastMessageAt?: Date;

    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;
}
