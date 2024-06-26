/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_vehicle_infos', function (table) {
        table.tinyint('size').comment("vehicle sequence according to size").comment('1 = Small, 2 = Medium, 3 = Large, 4 = Extra Large, 5 = Super Large').defaultTo(null).after('vehicle_name');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_vehicle_infos', function (table) {
    });
};