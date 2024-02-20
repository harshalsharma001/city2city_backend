/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema
    .createTable('c2c_job_items', function (table) {

        table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");

        table.integer('job_id', 11).comment("FK->c2c_jobs.id").defaultTo(null);
        table.foreign('job_id').references('id').inTable('c2c_jobs').onDelete('CASCADE').onUpdate('NO ACTION');

        table.integer('category_id', 11).comment("FK->c2c_categories.id").defaultTo(null);

        table.foreign('category_id').references('id').inTable('c2c_categories').onDelete('CASCADE').onUpdate('NO ACTION');
        table.integer('item_id', 11).comment("FK->c2c_categories.id").defaultTo(null);
        table.foreign('item_id').references('id').inTable('c2c_categories').onDelete('CASCADE').onUpdate('NO ACTION');
        table.integer('quantity', 11).notNullable();
        table.float('width');
        table.float('height');
        table.float('depth');

        table.integer('unit', 11).comment("FK->c2c_master_data.id").defaultTo(null);
        table.foreign('unit').references('id').inTable('c2c_master_data').onDelete('CASCADE').onUpdate('NO ACTION');

        table.float('estimated_weight');

        table.integer('weight_unit', 11).comment("FK->c2c_master_data.id").defaultTo(null);
        table.foreign('weight_unit').references('id').inTable('c2c_master_data').onDelete('CASCADE').onUpdate('NO ACTION');

        table.datetime('created_at').notNullable().defaultTo(knex.fn.now());
        table.datetime('updated_at').defaultTo(null);
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropSchema('c2c_job_items');

};
