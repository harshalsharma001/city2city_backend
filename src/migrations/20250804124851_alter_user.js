/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_users', function (table) {
        table.decimal('commission', 10, 2).defaultTo(0).after('is_payout_enable'); // Added commission column
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_users', function (table) {
        table.dropColumn('commission'); // Drop commission column
    });
};
