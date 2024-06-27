/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_B2B_enquires', function (table) {
        table.string('company_name', 50).after('country_code');
        table.string('estimated_stops', 25).after('company_name');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_B2B_enquires', function (table) {
    });
};