/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_users', function (table) {
        table.string("unique_id", 10).nullable().after('user_role');
        table.text('location').defaultTo(null).after('country_code');
        table.decimal('latitude', 11, 8).defaultTo(null).after('location');
        table.decimal('longitude', 11, 8).defaultTo(null).after('latitude');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_users', function (table) {
        // Rollback changes
        table.dropColumn("unique_id");
        table.dropColumn("location");
        table.dropColumn("latitude");
        table.dropColumn("longitude");
    });
};