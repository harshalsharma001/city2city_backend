/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_driver_availability', function (table) {
        table.json("time_slots").defaultTo(null).after('is_available');
        table.dropColumn("start_time");
        table.dropColumn("end_time");
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_driver_availability', function (table) {
        // Rollback changes
        table.dropColumn("time_slots");
    });
};


