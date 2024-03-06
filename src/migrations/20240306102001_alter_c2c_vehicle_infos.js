/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_vehicle_infos', function (table) {
        table.smallint("time", 5).defaultTo(null).after('vehicle_description');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_vehicle_infos', function (table) {
        // Rollback changes
        table.dropColumn("time");
    });
};


