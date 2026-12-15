import { useState, useRef, useEffect } from 'react';
import './App.css';

function App() {
  // Состояния игры: 'idle' (ожидание старта), 'waiting' (ждем зеленый), 'ready' (можно кликать), 'early' (слишком рано), 'result' (результат)
  const [status, setStatus] = useState('idle');
  const [results, setResults] = useState([]); // Список всех результатов
  const [currentTime, setCurrentTime] = useState(null); // Время текущего раунда

  const timerRef = useRef(null);
  const startTimeRef = useRef(null);

  // Очистка таймера при размонтировании компонента
  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  // Запуск нового раунда
  const startRound = () => {
    clearTimeout(timerRef.current);
    setStatus('waiting');
    setCurrentTime(null);

    // Случайная задержка от 1.5 до 4 секунд
    const delay = Math.floor(Math.random() * 2500) + 1500;

    timerRef.current = setTimeout(() => {
      setStatus('ready');
      startTimeRef.current = performance.now();
    }, delay);
  };

  // Обработка клика по игровому полю
  const handleAreaClick = () => {
    if (status === 'idle' || status === 'result' || status === 'early') {
      startRound();
    } else if (status === 'waiting') {
      // Игрок кликнул слишком рано
      clearTimeout(timerRef.current);
      setStatus('early');
    } else if (status === 'ready') {
      // Успешный клик — считаем время реакции
      const reactionTime = Math.round(performance.now() - startTimeRef.current);
      setCurrentTime(reactionTime);
      setResults((prevResults) => [...prevResults, reactionTime]);
      setStatus('result');
    }
  };

  // Вычисление статистики на основе всех сыгранных раундов
  const totalRounds = results.length;
  const bestResult = totalRounds > 0 ? Math.min(...results) : null;
  const lastResult = totalRounds > 0 ? results[totalRounds - 1] : null;
  const averageResult =
    totalRounds > 0
      ? Math.round(results.reduce((sum, time) => sum + time, 0) / totalRounds)
      : null;

  // Текст и класс для игрового поля в зависимости от статуса
  const getAreaContent = () => {
    switch (status) {
      case 'idle':
        return 'Нажмите здесь, чтобы начать раунд';
      case 'waiting':
        return 'Подождите... Не нажимайте, пока фон не станет зеленым!';
      case 'ready':
        return 'ЖМИ СЕЙЧАС!';
      case 'early':
        return 'Слишком рано! Нажмите, чтобы попробовать снова';
      case 'result':
        return `Ваше время: ${currentTime} мс. Нажмите для следующего раунда`;
      default:
        return '';
    }
  };

  return (
    <div className="app-container">
      <h1>Reaction Game</h1>

      {/* Блок статистики */}
      <div className="stats-panel">
        <div className="stat-card best">
          <span className="stat-label">Лучший результат</span>
          <span className="stat-value">
            {bestResult !== null ? `${bestResult} мс` : '—'}
          </span>
        </div>

        <div className="stat-card last">
          <span className="stat-label">Последний результат</span>
          <span className="stat-value">
            {lastResult !== null ? `${lastResult} мс` : '—'}
          </span>
        </div>

        <div className="stat-card average">
          <span className="stat-label">Среднее время ({totalRounds} раундов)</span>
          <span className="stat-value">
            {averageResult !== null ? `${averageResult} мс` : '—'}
          </span>
        </div>
      </div>

      {/* Игровое поле */}
      <div
        className={`game-area status-${status}`}
        onClick={handleAreaClick}
      >
        <p className="game-text">{getAreaContent()}</p>
      </div>

      {/* Список всех предыдущих результатов */}
      <div className="history-panel">
        <h2>Предыдущие результаты</h2>
        {results.length === 0 ? (
          <p className="empty-history">Пока нет сыгранных раундов. Сыграйте первый раунд!</p>
        ) : (
          <ul className="results-list">
            {/* Отображаем в обратном порядке (последние сверху), либо как есть */}
            {results.map((time, index) => (
              <li
                key={index}
                className={`result-item ${time === bestResult ? 'is-best' : ''}`}
              >
                <span>Раунд #{index + 1}</span>
                <strong>
                  {time} мс {time === bestResult && '🏆'}
                </strong>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;