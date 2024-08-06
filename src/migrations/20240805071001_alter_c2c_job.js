/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_jobs', function (table) {
        table.text('new_location').defaultTo(null).after('is_admin_assign');
        table.decimal('new_latitude', 11, 8).defaultTo(null).after('new_location');
        table.decimal('new_longitude', 11, 8).defaultTo(null).after('new_latitude');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_jobs', function (table) {
    });
};