/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_driver_services', function (table) {
        table.enum('status', ['pending', 'approved', 'rejected']).defaultTo('pending').comment('pending, approved,rejected').after('category_id');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_driver_services', function (table) {
        // Rollback changes
        table.dropColumn("status");
    });
};