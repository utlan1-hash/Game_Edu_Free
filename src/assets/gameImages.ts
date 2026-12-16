import { GameId } from '../types';
import heroClassroomImg from './images/hero_classroom_games_1797139223874.jpg';
import luckyWheelImg from './images/game_lucky_wheel_1797139223858.jpg';
import duckRaceImg from './images/game_duck_race_1797139224786.jpg';
import tugOfWarImg from './images/game_tug_of_war_1797139226012.jpg';
import mysteryBoxImg from './images/game_mystery_box_1797139225139.jpg';

export const HERO_CLASSROOM_IMAGE = heroClassroomImg;

export const GAME_CARD_IMAGES: Partial<Record<GameId, string>> = {
  'lucky-wheel': luckyWheelImg,
  'duck-race': duckRaceImg,
  'tug-of-war': tugOfWarImg,
  'mystery-box': mysteryBoxImg,
};
