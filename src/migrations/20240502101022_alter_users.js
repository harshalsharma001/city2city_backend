/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_users', function (table) {
        table.string("company_name", 100).nullable().after('user_role');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_users', function (table) {
        // Rollback changes
        table.dropColumn("company_name");
    });
};