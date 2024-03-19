/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_jobs', function (table) {
        table.boolean('is_admin_created').defaultTo(0).comment('0:no, 1:yes').after('payment_release');
        table.boolean('is_admin_assign').defaultTo(0).comment('0:no, 1:yes').after('is_admin_created');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_jobs', function (table) {
        // Rollback changes
        table.dropColumn("is_admin_created");
        table.dropColumn("is_admin_assign");
    });
};