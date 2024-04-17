/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_user_vehicles', function (table) {
        table.enum('status', ['pending', 'approved', 'rejected']).defaultTo('pending').comment('pending, approved,rejected').after('vehicle_description');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_user_vehicles', function (table) {
        // Rollback changes
        table.dropColumn("status");
    });
};