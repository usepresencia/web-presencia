import { Module } from '@nestjs/common';
import { FollowUpsController } from './followups.controller';

@Module({
    controllers: [FollowUpsController],
})
export class FollowUpsModule {}
