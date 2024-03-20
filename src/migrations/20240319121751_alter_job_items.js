/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
    return knex.schema.alterTable('c2c_job_items', function (table) {
        table.string('category_name', 50).after('item_id');
        table.string('item_name', 50).after('category_name');
        table.boolean('is_custom_item').defaultTo(0).comment('0:no, 1:yes').after('item_name');
    });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
    return knex.schema.alterTable('c2c_job_items', function (table) {
        // Rollback changes
        table.dropColumn("category_name");
        table.dropColumn("item_name");
        table.dropColumn("is_custom_item");
    });
};