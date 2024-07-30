/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_driver_services', function (table) {
        table.enum('service_type', ['category', 'no_help_required', 'driver_helper', 'driver_assistance', 'driver_2_helper', 'packing']).defaultTo('category').comment('category, no_help_required, driver_helper, driver_assistance, driver_2_helper, packing').after('status');
        table.boolean('service_enable').comment('1- For service type helpers/packing').defaultTo(null).after('service_type');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_driver_services', function (table) {
    });
};