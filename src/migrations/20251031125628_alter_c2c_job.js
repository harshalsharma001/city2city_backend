/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_jobs', function (table) {
        table.datetime('paid_date').nullable().after('payment_release');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_jobs', function (table) {
        // Remove only the newly added columns in down()
        table.dropColumn('paid_date');
    });
};
