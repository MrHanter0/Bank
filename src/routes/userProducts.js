const express = require('express');
const { Product } = require('../database/models/Product');
const { User } = require('../database/models/User');
const { UserProduct } = require('../database/models/UserProduct');
const {sequelize} = require('../database/config')

const router = express.Router();

console.log( "Доступные модели в sequelize.models:", Object.keys(sequelize.models));

// Получить все продукты пользователя
router.get('/user/:userId/products', async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findByPk(userId, {
      include: [{
        model: Product,
        as: 'Products',
        through: { attributes: [] } 
      }]
    });

    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    res.json({
      userId: user.id,
      products: user.Products.length > 0 ? user.Products : "Никаких продуктов пока нет"
    });
  } catch (error) {
    console.error('Ошибка:', error);
    res.status(500).json({ error: 'Ошибка сервера', details: error.message });
  }
});

// Получить всех пользователей продукта
router.get('/product/:productId/users', async (req, res) => {
  try {
    const { productId } = req.params;

    const product = await Product.findByPk(productId, {
      include: [{
        model: User,
        as: 'Users',
        through: {attributes: ["startDate", "endDate", "status", "accountNumber"]},
        attributes: ['id', 'firstName', 'lastName', 'email']
      }]
    });

    if (!product) {
      return res.status(404).json({ error: 'Продукт не найден' });
    }

    res.json({
      productId: product.id,
      productName: product.name,
      users: product.Users.length > 0 ? product.Users : "Пока никто не пользуется"
    });
  } catch (error) {
    console.error('Ошибка:', error);
    res.status(500).json({ error: 'Ошибка сервера', details: error.message });
  }
});

// Добавить продукт пользователю
router.post('/user/product', async (req, res) => {
  try {
    const { userId, productId, startDate, endDate, accountNumber, status } = req.body;

    if (!userId || !productId) {
      return res.status(400).json({ error: 'Необходимы userId и productId' });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    const product = await Product.findByPk(productId);
    if (!product) {
      return res.status(404).json({ error: 'Продукт не найден' });
    }

    if (product.currentOccupancy >= product.capacity) {
      return res.status(400).json({ 
        error: 'Продукт достиг максимальной вместимости',
        capacity: product.capacity,
        currentOccupancy: product.currentOccupancy
      });
    }

    const existingLink = await UserProduct.findOne({
      where: { user_id: userId, product_id: productId }
    });

    if (existingLink) {
      return res.status(400).json({ error: 'Этот продукт уже привязан к пользователю' });
    }

    const result = await sequelize.transaction(async (t) => {
      const link = await UserProduct.create({
        user_id: userId,
        product_id: productId,
        startDate, 
        endDate, 
        accountNumber, 
        status
      }, { transaction: t });

      await product.increment('currentOccupancy', { 
        by: 1, 
        transaction: t 
      });

      return link;
    });

    const newLink = await UserProduct.findByPk(result.id, {
      include: [
        { model: User, as: 'User', attributes: ['id', 'firstName', 'lastName'] },
        { model: Product, as: 'Product', attributes: ['id', 'name', 'type'] }
      ]
    });

    res.status(201).json({
      message: 'Продукт успешно привязан к пользователю',
      link: newLink
    });

  } catch (error) {
    console.error('Ошибка при создании связи:', error);
    res.status(500).json({ error: 'Ошибка сервера', details: error.message });
  }
});

// Удалить связь пользователь-продукт
router.delete('/user/product/:userId/:productId', async (req, res) => {
  try {
    const { userId, productId } = req.params;

    const result = await sequelize.transaction(async (t) => {
      const link = await UserProduct.findOne({
        where: { user_id: userId, product_id: productId },
        transaction: t
      });

      if (!link) {
        throw new Error('Связь не найдена');
      }

      await link.destroy({ transaction: t });

      const product = await Product.findByPk(productId, { transaction: t });
      if (product) {
        await product.decrement('currentOccupancy', { 
          by: 1, 
          transaction: t 
        });
      }

      return { success: true };
    });

    res.json({ 
      message: 'Связь успешно удалена',
      userId,
      productId
    });

  } catch (error) {
    console.error('Ошибка при удалении связи:', error);
    
    if (error.message === 'Связь не найдена') {
      return res.status(404).json({ error: error.message });
    }
    
    res.status(500).json({ error: 'Ошибка сервера', details: error.message });
  }
});

// Массовое удаление всех продуктов пользователя
router.delete('/user/:userId/products', async (req, res) => {
  try {
    const { userId } = req.params;

    const result = await sequelize.transaction(async (t) => {
      const links = await UserProduct.findAll({
        where: { user_id: userId },
        transaction: t
      });

      if (links.length === 0) {
        throw new Error('У пользователя нет привязанных продуктов');
      }

      for (const link of links) {
        const product = await Product.findByPk(link.product_id, { transaction: t });
        if (product) {
          await product.decrement('currentOccupancy', { 
            by: 1, 
            transaction: t 
          });
        }
      }

      const deletedCount = await UserProduct.destroy({
        where: { user_id: userId },
        transaction: t
      });

      return deletedCount;
    });

    res.json({ 
      message: `Удалено ${result} связей`,
      userId
    });

  } catch (error) {
    console.error('Ошибка при массовом удалении:', error);
    
    if (error.message === 'У пользователя нет привязанных продуктов') {
      return res.status(404).json({ error: error.message });
    }
    
    res.status(500).json({ error: 'Ошибка сервера', details: error.message });
  }
});

module.exports = router;