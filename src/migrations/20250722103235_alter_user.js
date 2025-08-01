/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.alterTable('c2c_users', function (table) {
        table.string("stripe_connected_id").after('stripe_customer_id').nullable();
        table.boolean("is_payout_enable").after('stripe_connected_id').defaultTo(false);
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.alterTable('c2c_users', function (table) {
        table.dropColumn("stripe_connected_id");
        table.dropColumn("is_payout_enable");
    });
};
