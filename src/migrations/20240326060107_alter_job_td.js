/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_jobs', function (table) {
        table.decimal("total_distance", 10, 2).nullable().after('destination_longitude');
        table.decimal("arrival_distance", 10, 2).nullable().after('total_distance');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_jobs', function (table) {
        // Rollback changes
        table.dropColumn("total_distance");
        table.dropColumn("arrival_distance");
    });
};
