/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_jobs', function (table) {
        table.enum('job_status', ['pending', 'inprogress', 'complete', 'reject_driver', 'reject_customer', 'cancel_by_admin']).defaultTo('pending').comment('pending, inprogress, complete, reject_driver, reject_customer,cancel_by_admin').alter();
        table.enum('payment_status', ['pending', 'failed', 'complete', 'refunded']).defaultTo('pending').comment('pending, failed, complete,refunded').alter();
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_jobs', function (table) {
        // Rollback changes
        table.dropColumn("payment_status");
        table.dropColumn("job_status");
    });
};