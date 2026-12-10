import { MigrationInterface, QueryRunner, Table, TableForeignKey, TableIndex } from 'typeorm';

export class CreateDocumentSharesTable1733849800000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create enum type for permission
    await queryRunner.query(`
      CREATE TYPE permission_enum AS ENUM ('viewer', 'editor');
    `);

    await queryRunner.createTable(
      new Table({
        name: 'document_shares',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'document_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'user_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'shared_by_id',
            type: 'uuid',
            isNullable: false,
          },
          {
            name: 'permission',
            type: 'permission_enum',
            default: "'viewer'",
            isNullable: false,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Create index on document_id
    await queryRunner.createIndex(
      'document_shares',
      new TableIndex({
        name: 'IDX_DOCUMENT_SHARE_DOCUMENT_ID',
        columnNames: ['document_id'],
      }),
    );

    // Create index on user_id
    await queryRunner.createIndex(
      'document_shares',
      new TableIndex({
        name: 'IDX_DOCUMENT_SHARE_USER_ID',
        columnNames: ['user_id'],
      }),
    );

    // Create unique constraint on document_id and user_id
    await queryRunner.query(`
      ALTER TABLE "document_shares" 
      ADD CONSTRAINT "UQ_document_shares_document_user" 
      UNIQUE ("document_id", "user_id");
    `);

    // Create foreign key for document_id
    await queryRunner.createForeignKey(
      'document_shares',
      new TableForeignKey({
        columnNames: ['document_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'documents',
        onDelete: 'CASCADE',
      }),
    );

    // Create foreign key for user_id
    await queryRunner.createForeignKey(
      'document_shares',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    // Create foreign key for shared_by_id
    await queryRunner.createForeignKey(
      'document_shares',
      new TableForeignKey({
        columnNames: ['shared_by_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const table = await queryRunner.getTable('document_shares');
    
    // Drop foreign keys
    const documentForeignKey = table.foreignKeys.find(
      (fk) => fk.columnNames.indexOf('document_id') !== -1,
    );
    if (documentForeignKey) {
      await queryRunner.dropForeignKey('document_shares', documentForeignKey);
    }

    const userForeignKey = table.foreignKeys.find(
      (fk) => fk.columnNames.indexOf('user_id') !== -1,
    );
    if (userForeignKey) {
      await queryRunner.dropForeignKey('document_shares', userForeignKey);
    }

    const sharedByForeignKey = table.foreignKeys.find(
      (fk) => fk.columnNames.indexOf('shared_by_id') !== -1,
    );
    if (sharedByForeignKey) {
      await queryRunner.dropForeignKey('document_shares', sharedByForeignKey);
    }

    // Drop unique constraint
    await queryRunner.query(`
      ALTER TABLE "document_shares" 
      DROP CONSTRAINT IF EXISTS "UQ_document_shares_document_user";
    `);

    // Drop indexes
    await queryRunner.dropIndex('document_shares', 'IDX_DOCUMENT_SHARE_DOCUMENT_ID');
    await queryRunner.dropIndex('document_shares', 'IDX_DOCUMENT_SHARE_USER_ID');

    // Drop table
    await queryRunner.dropTable('document_shares');

    // Drop enum type (check both possible names)
    await queryRunner.query(`DROP TYPE IF EXISTS document_shares_permission_enum;`);
    await queryRunner.query(`DROP TYPE IF EXISTS permission_enum;`);
  }
}
