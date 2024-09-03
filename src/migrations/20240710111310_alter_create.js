/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_temp_jobs', function (table) {
        table.string('source_city', 25).after('source_longitude');
        table.string('source_postal_code', 25).after('source_city');
        table.string('destination_city', 25).after('destination_longitude');
        table.string('destination_postal_code', 25).after('destination_city');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_temp_jobs', function (table) {
    });
};