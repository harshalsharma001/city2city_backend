/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_user_documents', function (table) {
        table.date('expiry_date').after('document_type');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_user_documents', function (table) {
        // Rollback changes
        table.dropColumn("expiry_date");
    });
};