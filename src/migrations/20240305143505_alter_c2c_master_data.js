/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_master_data', function (table) {
        table.smallint("time", 5).defaultTo(null).after('value_code');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_master_data', function (table) {
        // Rollback changes
        table.dropColumn("time");
    });
};


