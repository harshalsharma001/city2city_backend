/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_temp_jobs', function (table) {
        table.decimal("total_distance", 10, 2).notNullable().after('destination_longitude');
        table.decimal("arrival_distance", 10, 2).notNullable().after('total_distance');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_temp_jobs', function (table) {
        // Rollback changes
        table.dropColumn("total_distance");
        table.dropColumn("arrival_distance");
    });
};
