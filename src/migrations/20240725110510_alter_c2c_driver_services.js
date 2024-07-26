/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_driver_services', function (table) {
        table.enum('service_type', ['category', 'helper', 'packing']).defaultTo('category').comment('category,helper,packing').after('status');
        table.boolean('service_enable').comment('1- For service type helper/packing').defaultTo(null).after('service_type');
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