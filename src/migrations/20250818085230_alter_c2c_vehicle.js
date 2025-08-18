/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_user_vehicles', function (table) {
        table.json('vehicle_infos_json').nullable().after('vehicle_description'); 
        
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_user_vehicles', function (table) {
        table.dropColumn('c2c_user_vehicles');
    });
};
