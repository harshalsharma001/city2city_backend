/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function(knex) {
    return knex.schema.createTable('c2c_user_location', function(table) {
        table.specificType('id', 'int(11) NOT NULL AUTO_INCREMENT').primary().comment("primary key");
        table.integer('user_id', 11).comment("FK->c2c_users.id");
        table.foreign('user_id').references('id').inTable('c2c_users').onDelete('CASCADE').onUpdate('NO ACTION');
        table.tinyint('user_type', 4).nullable().comment('1: driver, 2: customer');
        table.text('location').notNullable();
        table.decimal('latitude').notNullable();
        table.decimal('longitude').notNullable();
        table.datetime('created_at').notNullable().defaultTo(knex.fn.now());
        table.dateTime("updated_at").nullable();
    }).then(() => {
        // Use raw query to add an index on register_type
        return knex.raw('ALTER TABLE `c2c_user_location` ADD INDEX `idx_user_type` (`user_type`)')
    })
  
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function(knex) {
    return knex.schema.dropTable('c2c_user_location');
};
