/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable('c2c_driver_services', function(table) {
        table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
        table.integer('driver_id', 11).comment("FK->c2c_users.id");
        table.foreign('driver_id').references('id').inTable('c2c_users').onDelete('CASCADE').onUpdate('NO ACTION');
        table.integer('category_id', 11).comment("FK->c2c_categories.id").defaultTo(null);
        table.foreign('category_id').references('id').inTable('c2c_categories').onDelete('CASCADE').onUpdate('NO ACTION');
        table.datetime('created_at').notNullable().defaultTo(knex.fn.now());
        table.dateTime("updated_at").nullable();
    })
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTable('c2c_driver_services');
};
