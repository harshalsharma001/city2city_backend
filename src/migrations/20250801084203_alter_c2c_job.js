/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_jobs', function (table) {
        table.string('payout_status').nullable().after('payment_release');
        table.string('payout_id').nullable().after('payout_status'); // e.g. Stripe/Tropipay ID
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_jobs', function (table) {
        // Remove only the newly added columns in down()
        table.dropColumn('payout_status');
        table.dropColumn('payout_id');
    });
};
