/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_jobs', function (table) {
        table.string("payment_intent", 100).nullable().after('job_status');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_jobs', function (table) {
        // Rollback changes
        table.dropColumn("payment_intent");
    });
};