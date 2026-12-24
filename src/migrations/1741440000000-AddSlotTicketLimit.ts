import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSlotTicketLimit1741440000000 implements MigrationInterface {
  name = 'AddSlotTicketLimit1741440000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE `game_slat_product` ADD COLUMN IF NOT EXISTS `max_tickets_per_user` int unsigned NOT NULL DEFAULT 50 AFTER `price`',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      'ALTER TABLE `game_slat_product` DROP COLUMN IF EXISTS `max_tickets_per_user`',
    );
  }
}
