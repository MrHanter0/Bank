const express = require('express');
const { Appointment } = require('../database/models/Appointment');
const { User } = require('../database/models/User');
const bcrypt = require('bcrypt');

const router = express.Router();

// Получение всех клиентов
router.get('/', async (req, res) => {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      include: [{ model: Appointment, as: 'Appointments' }]
    });
    res.json(users);
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Получение клиента по ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id, {
      attributes: { exclude: ['password'] },
      include: [{ model: Appointment, as: 'Appointments' }]
    });

    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    res.json(user);
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Создание клиента
router.post('/', async (req, res) => {
  try {
    const { firstName, lastName, email, password, phone, age, accessLevel, cardType } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      phone,
      age,
      accessLevel,
      cardType,
      role: 'client'
    });

    const userWithoutPassword = user.toJSON();
    delete userWithoutPassword.password;

    res.status(201).json(userWithoutPassword);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Обновление клиента
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    await user.update(req.body);

    const updatedUser = await User.findByPk(id, { attributes: { exclude: ['password'] } });
    res.json(updatedUser);
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Удаление клиента
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    await Appointment.destroy({ where: { userId: id } });
    await user.destroy();

    res.json({ message: 'Пользователь удален' });
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Заморозка клиента
router.put('/:id/freeze', async (req, res) => {
  try {
    const { id } = req.params;
    const { frozenUntil } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    await user.update({
      isFrozen: true,
      frozenUntil: frozenUntil || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    });

    res.json({ message: 'Пользователь заморожен' });
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

// Разморозка клиента
router.put('/:id/unfreeze', async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }

    await user.update({
      isFrozen: false,
      frozenUntil: null
    });

    res.json({ message: 'Пользователь разморожен' });
  } catch (error) {
    console.log(error)
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

module.exports = router;