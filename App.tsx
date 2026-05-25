import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Keyboard,
  Linking,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

const DATA_URL =
  'https://raw.githubusercontent.com/ismailoksuz/EAFC26-DataHub/main/data/players.csv';

type CardType = 'base' | 'tots' | 'icon' | 'hero' | 'special';

type Player = {
  id: string;
  name: string;
  fullName: string;
  overall: number;
  potential: number;
  cardType: CardType;
  promo: string;
  pace: string;
  shooting: string;
  passing: string;
  dribbling: string;
  defending: string;
  physical: string;
  position: string;
  team: string;
  league: string;
  nation: string;
  age: string;
  height: string;
  weight: string;
  weakFoot: string;
  skillMoves: string;
  preferredFoot: string;
  playStyles: string[];
  cardUrl: string;
  faceUrl: string;
  profileUrl: string;
  searchable: string;
};

const CARD_THEMES: Record<
  CardType,
  {
    label: string;
    backgroundColor: string;
    borderColor: string;
    accentColor: string;
    textColor: string;
    mutedTextColor: string;
  }
> = {
  base: {
    label: 'Base',
    backgroundColor: '#d7b859',
    borderColor: '#8d6e1d',
    accentColor: '#11140f',
    textColor: '#11140f',
    mutedTextColor: '#3c3210',
  },
  tots: {
    label: 'TOTS',
    backgroundColor: '#062f5f',
    borderColor: '#5ee6ff',
    accentColor: '#d9fbff',
    textColor: '#ffffff',
    mutedTextColor: '#b7eff8',
  },
  icon: {
    label: 'Icon',
    backgroundColor: '#f3ead7',
    borderColor: '#c9a653',
    accentColor: '#6d4c18',
    textColor: '#15120c',
    mutedTextColor: '#735f37',
  },
  hero: {
    label: 'Heroi',
    backgroundColor: '#3a1118',
    borderColor: '#ffcd6b',
    accentColor: '#ffd88a',
    textColor: '#fff8e8',
    mutedTextColor: '#ffdd9c',
  },
  special: {
    label: 'Especial',
    backgroundColor: '#231047',
    borderColor: '#ff73d2',
    accentColor: '#a8fff1',
    textColor: '#ffffff',
    mutedTextColor: '#d7c9ff',
  },
};

const SOFIFA_FACE_SEASONS = ['26', '25', '24', '23', '22'] as const;

const PLAYER_FACE_OVERRIDES: Record<string, string> = {
  'icon-pele':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Pele_con_brasil_%28cropped%29.jpg/330px-Pele_con_brasil_%28cropped%29.jpg',
  'icon-ronaldo':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/7/78/Ronaldo_Lu%C3%ADs_Naz%C3%A1rio_de_Lima_2019_%283x4_cropped%29.jpg/330px-Ronaldo_Lu%C3%ADs_Naz%C3%A1rio_de_Lima_2019_%283x4_cropped%29.jpg',
  'icon-zidane':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f3/Zinedine_Zidane_by_Tasnim_03.jpg/330px-Zinedine_Zidane_by_Tasnim_03.jpg',
  'icon-ronaldinho':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e8/Ronaldinho_in_2019.jpg/330px-Ronaldinho_in_2019.jpg',
  'icon-iniesta':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/5/57/Andr%C3%A9s_Iniesta_2019.jpg/330px-Andr%C3%A9s_Iniesta_2019.jpg',
  'hero-yaya':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b7/Yaya_Tour%C3%A9_%28cropped%29.jpg/330px-Yaya_Tour%C3%A9_%28cropped%29.jpg',
  'hero-lucio':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/9/94/Lucio_2019_%28cropped%29.jpg/330px-Lucio_2019_%28cropped%29.jpg',
  'hero-ginola':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a8/David_Ginola_Deauville_2014_2.jpg/330px-David_Ginola_Deauville_2014_2.jpg',
  'hero-ramires':
    'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a9/Chelsea_1_Man_City_1_%2816413207122%29.jpg/330px-Chelsea_1_Man_City_1_%2816413207122%29.jpg',
};

const LOCAL_BASE_PLAYERS: Player[] = [
  makeLocalPlayer({
    id: '231747',
    name: 'K. Mbappe',
    fullName: 'Kylian Mbappe',
    overall: 91,
    potential: 91,
    pace: '97',
    shooting: '90',
    passing: '81',
    dribbling: '92',
    defending: '37',
    physical: '76',
    position: 'ST, LW, LM',
    team: 'Real Madrid',
    league: 'La Liga',
    nation: 'France',
    age: '26',
    height: '178 cm',
    weight: '75 kg',
    weakFoot: '4',
    skillMoves: '5',
    preferredFoot: 'Right',
    playStyles: ['Rapid', 'Quick Step', 'Finesse Shot'],
  }),
  makeLocalPlayer({
    id: '209331',
    name: 'M. Salah',
    fullName: 'Mohamed Salah',
    overall: 91,
    potential: 91,
    pace: '89',
    shooting: '88',
    passing: '86',
    dribbling: '90',
    defending: '45',
    physical: '76',
    position: 'RM, RW',
    team: 'Liverpool',
    league: 'Premier League',
    nation: 'Egypt',
    age: '33',
    height: '175 cm',
    weight: '71 kg',
    weakFoot: '3',
    skillMoves: '4',
    preferredFoot: 'Left',
    playStyles: ['Finesse Shot', 'Rapid', 'Trivela'],
  }),
  makeLocalPlayer({
    id: '239085',
    name: 'E. Haaland',
    fullName: 'Erling Haaland',
    overall: 90,
    potential: 92,
    pace: '86',
    shooting: '91',
    passing: '70',
    dribbling: '80',
    defending: '45',
    physical: '88',
    position: 'ST',
    team: 'Manchester City',
    league: 'Premier League',
    nation: 'Norway',
    age: '25',
    height: '195 cm',
    weight: '94 kg',
    weakFoot: '3',
    skillMoves: '3',
    preferredFoot: 'Left',
    playStyles: ['Power Shot', 'Aerial Fortress', 'Acrobatic'],
  }),
  makeLocalPlayer({
    id: '252371',
    name: 'J. Bellingham',
    fullName: 'Jude Bellingham',
    overall: 90,
    potential: 94,
    pace: '80',
    shooting: '86',
    passing: '83',
    dribbling: '90',
    defending: '78',
    physical: '85',
    position: 'CAM, CM',
    team: 'Real Madrid',
    league: 'La Liga',
    nation: 'England',
    age: '22',
    height: '186 cm',
    weight: '75 kg',
    weakFoot: '4',
    skillMoves: '4',
    preferredFoot: 'Right',
    playStyles: ['Relentless+', 'Technical', 'First Touch'],
  }),
  makeLocalPlayer({
    id: '231866',
    name: 'Rodri',
    fullName: 'Rodrigo Hernandez Cascante',
    overall: 90,
    potential: 90,
    pace: '65',
    shooting: '80',
    passing: '86',
    dribbling: '84',
    defending: '86',
    physical: '85',
    position: 'CDM, CM',
    team: 'Manchester City',
    league: 'Premier League',
    nation: 'Spain',
    age: '29',
    height: '191 cm',
    weight: '82 kg',
    weakFoot: '4',
    skillMoves: '3',
    preferredFoot: 'Right',
    playStyles: ['Intercept', 'Long Ball Pass', 'Press Proven'],
  }),
  makeLocalPlayer({
    id: '277643',
    name: 'Lamine Yamal',
    fullName: 'Lamine Yamal',
    overall: 89,
    potential: 95,
    pace: '85',
    shooting: '81',
    passing: '86',
    dribbling: '90',
    defending: '23',
    physical: '53',
    position: 'RM, RW',
    team: 'FC Barcelona',
    league: 'La Liga',
    nation: 'Spain',
    age: '18',
    height: '180 cm',
    weight: '72 kg',
    weakFoot: '4',
    skillMoves: '4',
    preferredFoot: 'Left',
    playStyles: ['Technical', 'Flair', 'Trickster'],
  }),
  makeLocalPlayer({
    id: '238794',
    name: 'Vini Jr.',
    fullName: 'Vinicius Jose de Oliveira Junior',
    overall: 89,
    potential: 91,
    pace: '95',
    shooting: '84',
    passing: '81',
    dribbling: '91',
    defending: '29',
    physical: '69',
    position: 'LW, ST, LM',
    team: 'Real Madrid',
    league: 'La Liga',
    nation: 'Brazil',
    age: '25',
    height: '176 cm',
    weight: '73 kg',
    weakFoot: '4',
    skillMoves: '5',
    preferredFoot: 'Right',
    playStyles: ['Quick Step', 'Flair', 'Technical'],
  }),
  makeLocalPlayer({
    id: '239053',
    name: 'F. Valverde',
    fullName: 'Federico Valverde',
    overall: 89,
    potential: 90,
    pace: '88',
    shooting: '84',
    passing: '84',
    dribbling: '84',
    defending: '83',
    physical: '85',
    position: 'CM, CDM, RB',
    team: 'Real Madrid',
    league: 'La Liga',
    nation: 'Uruguay',
    age: '26',
    height: '182 cm',
    weight: '74 kg',
    weakFoot: '4',
    skillMoves: '3',
    preferredFoot: 'Right',
    playStyles: ['Relentless+', 'Power Shot', 'Rapid'],
  }),
  makeLocalPlayer({
    id: '202126',
    name: 'H. Kane',
    fullName: 'Harry Kane',
    overall: 89,
    potential: 89,
    pace: '64',
    shooting: '92',
    passing: '83',
    dribbling: '82',
    defending: '48',
    physical: '82',
    position: 'ST',
    team: 'FC Bayern Munchen',
    league: 'Bundesliga',
    nation: 'England',
    age: '32',
    height: '188 cm',
    weight: '85 kg',
    weakFoot: '5',
    skillMoves: '3',
    preferredFoot: 'Right',
    playStyles: ['Incisive Pass', 'Power Header', 'Finesse Shot'],
  }),
  makeLocalPlayer({
    id: '257534',
    name: 'C. Palmer',
    fullName: 'Cole Palmer',
    overall: 87,
    potential: 91,
    pace: '75',
    shooting: '83',
    passing: '87',
    dribbling: '87',
    defending: '50',
    physical: '65',
    position: 'CAM, RM, ST',
    team: 'Chelsea',
    league: 'Premier League',
    nation: 'England',
    age: '23',
    height: '185 cm',
    weight: '76 kg',
    weakFoot: '3',
    skillMoves: '4',
    preferredFoot: 'Left',
    playStyles: ['Inventive+', 'Finesse Shot', 'Technical'],
  }),
  makeLocalPlayer({
    id: '158023',
    name: 'L. Messi',
    fullName: 'Lionel Messi',
    overall: 86,
    potential: 86,
    pace: '78',
    shooting: '85',
    passing: '85',
    dribbling: '90',
    defending: '33',
    physical: '64',
    position: 'RW, ST, CAM, RM',
    team: 'Inter Miami',
    league: 'Major League Soccer',
    nation: 'Argentina',
    age: '38',
    height: '169 cm',
    weight: '67 kg',
    weakFoot: '4',
    skillMoves: '4',
    preferredFoot: 'Left',
    playStyles: ['Finesse Shot', 'Technical', 'Incisive Pass'],
  }),
  makeLocalPlayer({
    id: '20801',
    name: 'Cristiano Ronaldo',
    fullName: 'Cristiano Ronaldo dos Santos Aveiro',
    overall: 85,
    potential: 85,
    pace: '76',
    shooting: '88',
    passing: '76',
    dribbling: '80',
    defending: '34',
    physical: '76',
    position: 'ST',
    team: 'Al Nassr',
    league: 'ROSHN Saudi League',
    nation: 'Portugal',
    age: '40',
    height: '187 cm',
    weight: '83 kg',
    weakFoot: '4',
    skillMoves: '5',
    preferredFoot: 'Right',
    playStyles: ['Power Shot', 'Power Header', 'Aerial Fortress'],
  }),
  makeLocalPlayer({
    id: '264240',
    name: 'Gavi',
    fullName: 'Pablo Martin Paez Gavira',
    overall: 83,
    potential: 89,
    pace: '76',
    shooting: '66',
    passing: '78',
    dribbling: '85',
    defending: '68',
    physical: '70',
    position: 'CM, CAM',
    team: 'FC Barcelona',
    league: 'La Liga',
    nation: 'Spain',
    age: '21',
    height: '173 cm',
    weight: '70 kg',
    weakFoot: '3',
    skillMoves: '3',
    preferredFoot: 'Right',
    playStyles: ['Press Proven', 'Relentless', 'Tiki Taka'],
  }),
];

const SPECIAL_CARDS: Player[] = [
  makeLocalPlayer({
    id: '231747',
    name: 'K. Mbappe',
    fullName: 'Kylian Mbappe',
    overall: 97,
    potential: 97,
    cardType: 'tots',
    promo: 'TOTS',
    pace: '99',
    shooting: '97',
    passing: '91',
    dribbling: '98',
    defending: '48',
    physical: '88',
    position: 'ST, LW',
    team: 'Real Madrid',
    league: 'La Liga',
    nation: 'France',
    age: '26',
    height: '178 cm',
    weight: '75 kg',
    weakFoot: '4',
    skillMoves: '5',
    preferredFoot: 'Right',
    playStyles: ['Rapid+', 'Quick Step', 'Finesse Shot'],
  }),
  makeLocalPlayer({
    id: '277643',
    name: 'Lamine Yamal',
    fullName: 'Lamine Yamal',
    overall: 96,
    potential: 96,
    cardType: 'tots',
    promo: 'TOTS',
    pace: '96',
    shooting: '91',
    passing: '95',
    dribbling: '98',
    defending: '38',
    physical: '72',
    position: 'RW, RM',
    team: 'FC Barcelona',
    league: 'La Liga',
    nation: 'Spain',
    age: '18',
    height: '180 cm',
    weight: '72 kg',
    weakFoot: '4',
    skillMoves: '5',
    preferredFoot: 'Left',
    playStyles: ['Technical+', 'Flair', 'Trickster'],
  }),
  makeLocalPlayer({
    id: '238794',
    name: 'Vini Jr.',
    fullName: 'Vinicius Jose de Oliveira Junior',
    overall: 96,
    potential: 96,
    cardType: 'tots',
    promo: 'TOTS',
    pace: '99',
    shooting: '94',
    passing: '91',
    dribbling: '98',
    defending: '42',
    physical: '82',
    position: 'LW, LM',
    team: 'Real Madrid',
    league: 'La Liga',
    nation: 'Brazil',
    age: '25',
    height: '176 cm',
    weight: '73 kg',
    weakFoot: '4',
    skillMoves: '5',
    preferredFoot: 'Right',
    playStyles: ['Quick Step+', 'Flair', 'Technical'],
  }),
  makeLocalPlayer({
    id: '252371',
    name: 'J. Bellingham',
    fullName: 'Jude Bellingham',
    overall: 95,
    potential: 95,
    cardType: 'tots',
    promo: 'TOTS',
    pace: '90',
    shooting: '94',
    passing: '93',
    dribbling: '96',
    defending: '90',
    physical: '94',
    position: 'CAM, CM',
    team: 'Real Madrid',
    league: 'La Liga',
    nation: 'England',
    age: '22',
    height: '186 cm',
    weight: '75 kg',
    weakFoot: '4',
    skillMoves: '4',
    preferredFoot: 'Right',
    playStyles: ['Relentless+', 'Technical', 'First Touch'],
  }),
  makeLocalPlayer({
    id: '209331',
    name: 'M. Salah',
    fullName: 'Mohamed Salah',
    overall: 95,
    potential: 95,
    cardType: 'tots',
    promo: 'TOTS',
    pace: '96',
    shooting: '95',
    passing: '93',
    dribbling: '96',
    defending: '58',
    physical: '86',
    position: 'RW, RM',
    team: 'Liverpool',
    league: 'Premier League',
    nation: 'Egypt',
    age: '33',
    height: '175 cm',
    weight: '71 kg',
    weakFoot: '3',
    skillMoves: '4',
    preferredFoot: 'Left',
    playStyles: ['Finesse Shot+', 'Rapid', 'Trivela'],
  }),
  makeLocalPlayer({
    id: 'icon-pele',
    name: 'Pele',
    fullName: 'Edson Arantes do Nascimento',
    overall: 95,
    potential: 95,
    cardType: 'icon',
    promo: 'Icon',
    pace: '95',
    shooting: '96',
    passing: '93',
    dribbling: '96',
    defending: '60',
    physical: '76',
    position: 'CAM, CF, ST',
    team: 'Icons',
    league: 'Icons',
    nation: 'Brazil',
    age: '-',
    height: '173 cm',
    weight: '70 kg',
    weakFoot: '4',
    skillMoves: '5',
    preferredFoot: 'Right',
    playStyles: ['Finesse Shot+', 'Technical', 'First Touch'],
  }),
  makeLocalPlayer({
    id: 'icon-ronaldo',
    name: 'Ronaldo',
    fullName: 'Ronaldo Nazario',
    overall: 94,
    potential: 94,
    cardType: 'icon',
    promo: 'Icon',
    pace: '96',
    shooting: '95',
    passing: '82',
    dribbling: '95',
    defending: '46',
    physical: '78',
    position: 'ST, CF',
    team: 'Icons',
    league: 'Icons',
    nation: 'Brazil',
    age: '-',
    height: '183 cm',
    weight: '78 kg',
    weakFoot: '5',
    skillMoves: '5',
    preferredFoot: 'Right',
    playStyles: ['Quick Step+', 'Power Shot', 'Technical'],
  }),
  makeLocalPlayer({
    id: 'icon-zidane',
    name: 'Zidane',
    fullName: 'Zinedine Zidane',
    overall: 94,
    potential: 94,
    cardType: 'icon',
    promo: 'Icon',
    pace: '82',
    shooting: '91',
    passing: '95',
    dribbling: '95',
    defending: '75',
    physical: '86',
    position: 'CAM, CM',
    team: 'Icons',
    league: 'Icons',
    nation: 'France',
    age: '-',
    height: '185 cm',
    weight: '77 kg',
    weakFoot: '5',
    skillMoves: '5',
    preferredFoot: 'Right',
    playStyles: ['Incisive Pass+', 'Technical', 'Press Proven'],
  }),
  makeLocalPlayer({
    id: 'icon-ronaldinho',
    name: 'Ronaldinho',
    fullName: 'Ronaldo de Assis Moreira',
    overall: 93,
    potential: 93,
    cardType: 'icon',
    promo: 'Icon',
    pace: '92',
    shooting: '90',
    passing: '91',
    dribbling: '96',
    defending: '40',
    physical: '80',
    position: 'LW, CAM',
    team: 'Icons',
    league: 'Icons',
    nation: 'Brazil',
    age: '-',
    height: '181 cm',
    weight: '80 kg',
    weakFoot: '4',
    skillMoves: '5',
    preferredFoot: 'Right',
    playStyles: ['Flair+', 'Technical', 'Trickster'],
  }),
  makeLocalPlayer({
    id: 'icon-iniesta',
    name: 'Iniesta',
    fullName: 'Andres Iniesta',
    overall: 91,
    potential: 91,
    cardType: 'icon',
    promo: 'Icon',
    pace: '80',
    shooting: '82',
    passing: '94',
    dribbling: '94',
    defending: '75',
    physical: '70',
    position: 'CM, CAM',
    team: 'Icons',
    league: 'Icons',
    nation: 'Spain',
    age: '-',
    height: '171 cm',
    weight: '68 kg',
    weakFoot: '4',
    skillMoves: '4',
    preferredFoot: 'Right',
    playStyles: ['Tiki Taka+', 'Technical', 'First Touch'],
  }),
  makeLocalPlayer({
    id: 'hero-yaya',
    name: 'Yaya Toure',
    fullName: 'Yaya Toure',
    overall: 91,
    potential: 91,
    cardType: 'hero',
    promo: 'UT Hero',
    pace: '83',
    shooting: '87',
    passing: '88',
    dribbling: '88',
    defending: '86',
    physical: '92',
    position: 'CM, CDM',
    team: 'UT Heroes',
    league: 'Premier League',
    nation: 'Ivory Coast',
    age: '-',
    height: '188 cm',
    weight: '90 kg',
    weakFoot: '4',
    skillMoves: '4',
    preferredFoot: 'Right',
    playStyles: ['Power Shot+', 'Long Ball Pass', 'Bruiser'],
  }),
  makeLocalPlayer({
    id: 'hero-lucio',
    name: 'Lucio',
    fullName: 'Lucio',
    overall: 90,
    potential: 90,
    cardType: 'hero',
    promo: 'UT Hero',
    pace: '82',
    shooting: '70',
    passing: '78',
    dribbling: '77',
    defending: '92',
    physical: '90',
    position: 'CB',
    team: 'UT Heroes',
    league: 'Serie A',
    nation: 'Brazil',
    age: '-',
    height: '188 cm',
    weight: '84 kg',
    weakFoot: '3',
    skillMoves: '2',
    preferredFoot: 'Right',
    playStyles: ['Block+', 'Intercept', 'Power Header'],
  }),
  makeLocalPlayer({
    id: 'hero-ginola',
    name: 'Ginola',
    fullName: 'David Ginola',
    overall: 90,
    potential: 90,
    cardType: 'hero',
    promo: 'UT Hero',
    pace: '91',
    shooting: '90',
    passing: '88',
    dribbling: '91',
    defending: '50',
    physical: '82',
    position: 'LM, LW, ST',
    team: 'UT Heroes',
    league: 'Ligue 1',
    nation: 'France',
    age: '-',
    height: '186 cm',
    weight: '83 kg',
    weakFoot: '5',
    skillMoves: '5',
    preferredFoot: 'Right',
    playStyles: ['Technical+', 'Finesse Shot', 'Flair'],
  }),
  makeLocalPlayer({
    id: 'hero-ramires',
    name: 'Ramires',
    fullName: 'Ramires',
    overall: 89,
    potential: 89,
    cardType: 'hero',
    promo: 'UT Hero',
    pace: '91',
    shooting: '80',
    passing: '83',
    dribbling: '86',
    defending: '87',
    physical: '84',
    position: 'CM, CDM',
    team: 'UT Heroes',
    league: 'Premier League',
    nation: 'Brazil',
    age: '-',
    height: '180 cm',
    weight: '73 kg',
    weakFoot: '3',
    skillMoves: '3',
    preferredFoot: 'Right',
    playStyles: ['Relentless+', 'Intercept', 'Rapid'],
  }),
  makeLocalPlayer({
    id: '257534',
    name: 'C. Palmer',
    fullName: 'Cole Palmer',
    overall: 91,
    potential: 91,
    cardType: 'special',
    promo: 'Trailblazers',
    pace: '84',
    shooting: '90',
    passing: '92',
    dribbling: '92',
    defending: '60',
    physical: '76',
    position: 'CAM, RM',
    team: 'Chelsea',
    league: 'Premier League',
    nation: 'England',
    age: '23',
    height: '185 cm',
    weight: '76 kg',
    weakFoot: '3',
    skillMoves: '4',
    preferredFoot: 'Left',
    playStyles: ['Finesse Shot+', 'Inventive', 'Technical'],
  }),
  makeLocalPlayer({
    id: '239085',
    name: 'E. Haaland',
    fullName: 'Erling Haaland',
    overall: 93,
    potential: 93,
    cardType: 'special',
    promo: 'Thunderstruck',
    pace: '90',
    shooting: '95',
    passing: '78',
    dribbling: '86',
    defending: '50',
    physical: '93',
    position: 'ST',
    team: 'Manchester City',
    league: 'Premier League',
    nation: 'Norway',
    age: '25',
    height: '195 cm',
    weight: '94 kg',
    weakFoot: '3',
    skillMoves: '3',
    preferredFoot: 'Left',
    playStyles: ['Power Shot+', 'Aerial Fortress', 'Acrobatic'],
  }),
  makeLocalPlayer({
    id: '158023',
    name: 'L. Messi',
    fullName: 'Lionel Messi',
    overall: 91,
    potential: 91,
    cardType: 'special',
    promo: 'Flashback',
    pace: '86',
    shooting: '91',
    passing: '92',
    dribbling: '95',
    defending: '40',
    physical: '72',
    position: 'RW, CAM',
    team: 'Inter Miami',
    league: 'Major League Soccer',
    nation: 'Argentina',
    age: '38',
    height: '169 cm',
    weight: '67 kg',
    weakFoot: '4',
    skillMoves: '4',
    preferredFoot: 'Left',
    playStyles: ['Finesse Shot+', 'Technical', 'Incisive Pass'],
  }),
  makeLocalPlayer({
    id: '264240',
    name: 'Gavi',
    fullName: 'Pablo Martin Paez Gavira',
    overall: 88,
    potential: 88,
    cardType: 'special',
    promo: 'Future Stars',
    pace: '85',
    shooting: '78',
    passing: '86',
    dribbling: '91',
    defending: '80',
    physical: '82',
    position: 'CM, CAM',
    team: 'FC Barcelona',
    league: 'La Liga',
    nation: 'Spain',
    age: '21',
    height: '173 cm',
    weight: '70 kg',
    weakFoot: '3',
    skillMoves: '4',
    preferredFoot: 'Right',
    playStyles: ['Press Proven+', 'Relentless', 'Tiki Taka'],
  }),
];

const LOCAL_PLAYERS = sortCards(LOCAL_BASE_PLAYERS);

type PlayerInput = Omit<
  Player,
  'cardUrl' | 'faceUrl' | 'profileUrl' | 'searchable' | 'cardType' | 'promo'
> &
  Partial<Pick<Player, 'cardType' | 'promo'>>;

function makeLocalPlayer(input: PlayerInput) {
  const cardType = input.cardType ?? 'base';
  const promo = input.promo ?? CARD_THEMES[cardType].label;

  return {
    ...input,
    cardType,
    promo,
    cardUrl: cardType === 'base' ? getCardUrl(input.id) : '',
    faceUrl: getFaceUrl(input.id),
    profileUrl: '',
    searchable: makeSearchText({ ...input, cardType, promo }),
  };
}

function getCardUrl(id: string) {
  return `https://ratings-images-prod.pulse.ea.com/FC26/components/items/${id}_en.webp`;
}

function getSofifaFaceUrl(id: string, season: (typeof SOFIFA_FACE_SEASONS)[number]) {
  if (!/^\d+$/.test(id)) {
    return '';
  }

  const paddedId = id.padStart(6, '0');
  return `https://cdn.sofifa.net/players/${paddedId.slice(0, 3)}/${paddedId.slice(3)}/${season}_120.png`;
}

function getFaceUrl(id: string) {
  return PLAYER_FACE_OVERRIDES[id] || getSofifaFaceUrl(id, SOFIFA_FACE_SEASONS[0]);
}

function isRemoteImageUrl(url: string) {
  return /^https?:\/\//i.test(url);
}

function uniqueRemoteUrls(urls: string[]) {
  return urls.filter((url, index, list) => isRemoteImageUrl(url) && list.indexOf(url) === index);
}

function getFaceUrlCandidates(player: Pick<Player, 'id' | 'faceUrl'>) {
  return uniqueRemoteUrls([
    player.faceUrl,
    PLAYER_FACE_OVERRIDES[player.id] || '',
    ...SOFIFA_FACE_SEASONS.map((season) => getSofifaFaceUrl(player.id, season)),
  ]);
}

function sortCards(players: Player[]) {
  const typeWeight: Record<CardType, number> = {
    tots: 5,
    icon: 4,
    hero: 3,
    special: 2,
    base: 1,
  };

  return [...players].sort(
    (first, second) =>
      typeWeight[second.cardType] - typeWeight[first.cardType] ||
      second.overall - first.overall ||
      second.potential - first.potential,
  );
}

function normalizeText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function makeSearchText(
  player: Pick<Player, 'name' | 'fullName' | 'team' | 'league' | 'nation' | 'position' | 'cardType' | 'promo'>,
) {
  return normalizeText(
    `${player.name} ${player.fullName} ${player.team} ${player.league} ${player.nation} ${player.position} ${player.cardType} ${player.promo}`,
  );
}

function cleanStat(value: string) {
  if (!value) {
    return '-';
  }

  const numberValue = Number(value);

  if (Number.isNaN(numberValue)) {
    return value;
  }

  return String(Math.round(numberValue));
}

function cleanText(value: string, fallback = '-') {
  return value?.trim() || fallback;
}

function parseCsvLine(line: string) {
  const cells: string[] = [];
  let current = '';
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];

    if (char === '"' && quoted && next === '"') {
      current += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      quoted = !quoted;
      continue;
    }

    if (char === ',' && !quoted) {
      cells.push(current);
      current = '';
      continue;
    }

    current += char;
  }

  cells.push(current);
  return cells;
}

function parsePlayersCsv(csv: string) {
  const lines = csv.split(/\r?\n/).filter(Boolean);
  const headers = parseCsvLine(lines[0]);
  const indexByHeader = new Map(headers.map((header, index) => [header, index]));

  function field(row: string[], name: string) {
    const index = indexByHeader.get(name);
    return index === undefined ? '' : row[index] ?? '';
  }

  return lines
    .slice(1)
    .map((line) => {
      const row = parseCsvLine(line);
      const id = field(row, 'player_id');
      const name = cleanText(field(row, 'short_name'), '');
      const overall = Number(field(row, 'overall'));

      if (!id || !name || Number.isNaN(overall)) {
        return null;
      }

      const player: Player = {
        id,
        name,
        fullName: cleanText(field(row, 'long_name'), name),
        overall,
        potential: Number(field(row, 'potential')) || overall,
        cardType: 'base',
        promo: 'Base',
        pace: cleanStat(field(row, 'pace')),
        shooting: cleanStat(field(row, 'shooting')),
        passing: cleanStat(field(row, 'passing')),
        dribbling: cleanStat(field(row, 'dribbling')),
        defending: cleanStat(field(row, 'defending')),
        physical: cleanStat(field(row, 'physic')),
        position: cleanText(field(row, 'player_positions')),
        team: cleanText(field(row, 'club_name'), 'Sem clube'),
        league: cleanText(field(row, 'league_name'), 'Sem liga'),
        nation: cleanText(field(row, 'nationality_name')),
        age: cleanText(field(row, 'age')),
        height: `${cleanText(field(row, 'height_cm'), '?')} cm`,
        weight: `${cleanText(field(row, 'weight_kg'), '?')} kg`,
        weakFoot: cleanText(field(row, 'weak_foot')),
        skillMoves: cleanText(field(row, 'skill_moves')),
        preferredFoot: cleanText(field(row, 'preferred_foot')),
        playStyles: field(row, 'player_traits')
          .split(',')
          .map((item) => item.replace(/\u00a0/g, ' ').trim())
          .filter(Boolean)
          .slice(0, 5),
        cardUrl: getCardUrl(id),
        faceUrl: cleanText(field(row, 'player_face_url'), getFaceUrl(id)),
        profileUrl: field(row, 'player_url') ? `https://sofifa.com${field(row, 'player_url')}` : '',
        searchable: '',
      };

      player.searchable = makeSearchText(player);
      return player;
    })
    .filter((player): player is Player => !!player)
    .sort((first, second) => second.overall - first.overall || second.potential - first.potential);
}

function searchCards(players: Player[], query: string) {
  const tokens = normalizeText(query).split(/\s+/).filter(Boolean);
  const baseCards = players.filter((player) => player.cardType === 'base');

  if (!tokens.length) {
    return baseCards;
  }

  return baseCards.filter((player) => tokens.every((token) => player.searchable.includes(token)));
}

export default function App() {
  const [query, setQuery] = useState('');
  const [players, setPlayers] = useState<Player[]>(LOCAL_PLAYERS);
  const [isLoading, setIsLoading] = useState(true);
  const [source, setSource] = useState<'online' | 'local'>('local');

  useEffect(() => {
    let isMounted = true;

    async function loadPlayers() {
      try {
        const response = await fetch(DATA_URL);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const csv = await response.text();
        const parsedPlayers = parsePlayersCsv(csv);

        if (parsedPlayers.length < 100) {
          throw new Error('Base FC26 incompleta');
        }

        if (isMounted) {
          setPlayers(sortCards(parsedPlayers));
          setSource('online');
        }
      } catch {
        if (isMounted) {
          setPlayers(LOCAL_PLAYERS);
          setSource('local');
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadPlayers();

    return () => {
      isMounted = false;
    };
  }, []);

  const visiblePlayers = useMemo(
    () => searchCards(players, query).slice(0, 40),
    [players, query],
  );

  const statusMessage = useMemo(() => {
    if (isLoading) {
      return 'Carregando base de cartas FC26...';
    }

    if (!visiblePlayers.length) {
      return 'Nenhuma carta encontrada. Tente nome, clube, pais ou posicao.';
    }

    if (source === 'local') {
      return `Busca funcionando com ${players.length} cartas base locais.`;
    }

    return `${visiblePlayers.length} resultado${visiblePlayers.length === 1 ? '' : 's'} em ${players.length} cartas base.`;
  }, [isLoading, players.length, source, visiblePlayers.length]);

  function submitSearch() {
    Keyboard.dismiss();
  }

  function clearSearch() {
    setQuery('');
    Keyboard.dismiss();
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView
        contentContainerStyle={styles.page}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.logoRow}>
            <View style={styles.logoMark}>
              <Text style={styles.logoEa}>EA</Text>
            </View>
            <View style={styles.logoTextBlock}>
              <Text style={styles.logoTitle}>FC 26</Text>
              <Text style={styles.logoSubtitle}>Cards Base</Text>
            </View>
          </View>
          <Text style={styles.title}>Busque sua carta</Text>
          <View style={styles.headerStats}>
            <View style={styles.headerStat}>
              <Text style={styles.headerStatValue}>{players.length}</Text>
              <Text style={styles.headerStatLabel}>cartas base</Text>
            </View>
          </View>
        </View>

        <View style={styles.searchPanel}>
          <Text style={styles.searchLabel}>Buscar carta</Text>
          <View style={styles.inputRow}>
            <TextInput
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={submitSearch}
              placeholder="Jogador, clube, pais ou posicao"
              placeholderTextColor="#7c8578"
              returnKeyType="search"
              style={styles.input}
            />
            <Pressable
              onPress={submitSearch}
              style={({ pressed }) => [styles.searchButton, pressed && styles.pressed]}
            >
              <Text style={styles.searchButtonText}>Buscar</Text>
            </Pressable>
          </View>

          <View style={styles.statusRow}>
            {isLoading && <ActivityIndicator color="#2d6a4f" size="small" />}
            <Text style={styles.message}>{statusMessage}</Text>
          </View>

          {!!query && (
            <Pressable
              onPress={clearSearch}
              style={({ pressed }) => [styles.clearButton, pressed && styles.pressed]}
            >
              <Text style={styles.clearButtonText}>Limpar busca</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.results}>
          {visiblePlayers.map((player) => (
            <PlayerCard key={`${player.cardType}-${player.promo}-${player.id}`} player={player} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function PlayerCard({ player }: { player: Player }) {
  const [cardFailed, setCardFailed] = useState(false);
  const [faceIndex, setFaceIndex] = useState(0);
  const { width } = useWindowDimensions();
  const theme = CARD_THEMES[player.cardType];
  const faceUrls = useMemo(() => getFaceUrlCandidates(player), [player.faceUrl, player.id]);
  const currentFaceUrl = faceUrls[faceIndex] ?? '';
  const hasCardImage = !!player.cardUrl && !cardFailed;
  const isCompact = width < 390;

  useEffect(() => {
    setCardFailed(false);
    setFaceIndex(0);
  }, [player.cardUrl, player.faceUrl, player.id]);

  return (
    <View style={[styles.playerCard, isCompact && styles.playerCardCompact]}>
      <View style={[styles.cardImageWrap, isCompact && styles.cardImageWrapCompact]}>
        {hasCardImage ? (
          <Image
            source={{ uri: player.cardUrl }}
            onError={() => setCardFailed(true)}
            resizeMode="contain"
            style={[styles.cardImage, isCompact && styles.cardImageCompact]}
          />
        ) : (
          <View
            style={[
              styles.cardFallback,
              isCompact && styles.cardFallbackCompact,
              {
                backgroundColor: theme.backgroundColor,
                borderColor: theme.borderColor,
              },
            ]}
          >
            <View style={[styles.cardAccentTop, { backgroundColor: theme.accentColor }]} />
            <View style={[styles.cardAccentBottom, { backgroundColor: theme.borderColor }]} />

            <View style={styles.fallbackHeader}>
              <Text
                style={[
                  styles.fallbackOverall,
                  isCompact && styles.fallbackOverallCompact,
                  { color: theme.textColor },
                ]}
              >
                {player.overall}
              </Text>
              <Text
                style={[
                  styles.fallbackPosition,
                  isCompact && styles.fallbackPositionCompact,
                  { color: theme.mutedTextColor },
                ]}
              >
                {player.position.split(',')[0]}
              </Text>
            </View>

            <View style={[styles.faceFrame, isCompact && styles.faceFrameCompact]}>
              {currentFaceUrl ? (
                <Image
                  source={{ uri: currentFaceUrl }}
                  onError={() => setFaceIndex((current) => current + 1)}
                  resizeMode="contain"
                  style={[styles.faceImage, isCompact && styles.faceImageCompact]}
                />
              ) : (
                <View
                  style={[
                    styles.facePlaceholder,
                    isCompact && styles.facePlaceholderCompact,
                    { backgroundColor: theme.accentColor },
                  ]}
                >
                  <Text
                    style={[
                      styles.facePlaceholderText,
                      isCompact && styles.facePlaceholderTextCompact,
                      { color: theme.backgroundColor },
                    ]}
                  >
                    {player.position.split(',')[0]}
                  </Text>
                </View>
              )}
            </View>

            <View style={[styles.fallbackPromo, { borderColor: theme.borderColor }]}>
              <Text numberOfLines={1} style={[styles.fallbackPromoText, { color: theme.accentColor }]}>
                {player.promo}
              </Text>
            </View>

            <Text
              numberOfLines={2}
              style={[styles.fallbackName, isCompact && styles.fallbackNameCompact, { color: theme.textColor }]}
            >
              {player.name}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.playerInfo}>
        <View style={styles.playerTopLine}>
          <View style={styles.nameBlock}>
            <Text numberOfLines={2} style={styles.playerName}>
              {player.name}
            </Text>
            <Text numberOfLines={2} style={styles.playerMeta}>
              {player.position} - {player.team}
            </Text>
            <View
              style={[
                styles.promoPill,
                {
                  backgroundColor: theme.backgroundColor,
                  borderColor: theme.borderColor,
                },
              ]}
            >
              <Text style={[styles.promoPillText, { color: theme.textColor }]}>{player.promo}</Text>
            </View>
          </View>
          <View
            style={[
              styles.ratingBox,
              player.cardType !== 'base' && {
                backgroundColor: theme.backgroundColor,
                borderColor: theme.borderColor,
                borderWidth: 1,
              },
            ]}
          >
            <Text
              style={[
                styles.ratingValue,
                player.cardType !== 'base' && { color: theme.accentColor },
              ]}
            >
              {player.overall}
            </Text>
            <Text
              style={[
                styles.ratingLabel,
                player.cardType !== 'base' && { color: theme.textColor },
              ]}
            >
              OVR
            </Text>
          </View>
        </View>

        <Text numberOfLines={2} style={styles.playerSubMeta}>
          {player.nation} - {player.league} - {player.age} anos
        </Text>

        <View style={styles.statsGrid}>
          <Stat label="PAC" value={player.pace} tone="#e04f4f" />
          <Stat label="SHO" value={player.shooting} tone="#d8a02d" />
          <Stat label="PAS" value={player.passing} tone="#2c83cc" />
          <Stat label="DRI" value={player.dribbling} tone="#31a66a" />
          <Stat label="DEF" value={player.defending} tone="#6f5ab8" />
          <Stat label="PHY" value={player.physical} tone="#cb6e38" />
        </View>

        <View style={styles.detailRow}>
          <Detail label="Pe" value={player.preferredFoot} />
          <Detail label="Skill" value={`${player.skillMoves} st`} />
          <Detail label="Fraco" value={`${player.weakFoot} st`} />
        </View>

        {!!player.playStyles.length && (
          <View style={styles.tagsRow}>
            {player.playStyles.slice(0, 4).map((style) => (
              <View key={style} style={styles.tag}>
                <Text numberOfLines={1} style={styles.tagText}>
                  {style}
                </Text>
              </View>
            ))}
          </View>
        )}

        <View style={styles.actionRow}>
          {!!player.cardUrl && (
            <Pressable
              onPress={() => Linking.openURL(player.cardUrl)}
              style={({ pressed }) => [styles.profileButton, pressed && styles.pressed]}
            >
              <Text style={styles.profileButtonText}>Abrir carta</Text>
            </Pressable>
          )}
          {!!player.profileUrl && (
            <Pressable
              onPress={() => Linking.openURL(player.profileUrl)}
              style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
            >
              <Text style={styles.secondaryButtonText}>Dados</Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <View style={styles.statBox}>
      <View style={[styles.statDot, { backgroundColor: tone }]} />
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailItem}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text numberOfLines={1} style={styles.detailValue}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#10140f',
  },
  page: {
    minHeight: '100%',
    paddingBottom: 32,
    backgroundColor: '#eef1e8',
  },
  header: {
    backgroundColor: '#10140f',
    paddingHorizontal: 20,
    paddingBottom: 24,
    paddingTop: Platform.select({ ios: 16, default: 28 }),
  },
  logoRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  logoMark: {
    alignItems: 'center',
    backgroundColor: '#f8faf4',
    borderColor: '#d6b65a',
    borderRadius: 8,
    borderWidth: 2,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  logoEa: {
    color: '#10140f',
    fontSize: 21,
    fontWeight: '900',
    letterSpacing: 0,
  },
  logoTextBlock: {
    minWidth: 0,
  },
  logoTitle: {
    color: '#f8faf4',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 0,
  },
  logoSubtitle: {
    color: '#d6b65a',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0,
    marginTop: 1,
    textTransform: 'uppercase',
  },
  title: {
    color: '#f8faf4',
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 0,
    marginTop: 18,
  },
  headerStats: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  headerStat: {
    borderColor: '#2e362b',
    borderRadius: 8,
    borderWidth: 1,
    minWidth: 96,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  headerStatValue: {
    color: '#f8faf4',
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0,
  },
  headerStatLabel: {
    color: '#aab4a3',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0,
    marginTop: 2,
    textTransform: 'uppercase',
  },
  searchPanel: {
    backgroundColor: '#f9faf5',
    borderColor: '#d9ddcf',
    borderRadius: 8,
    borderWidth: 1,
    marginHorizontal: 14,
    marginTop: -10,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 3,
  },
  searchLabel: {
    color: '#151a13',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    backgroundColor: '#ffffff',
    borderColor: '#cbd2c1',
    borderRadius: 8,
    borderWidth: 1,
    color: '#151a13',
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    minHeight: 50,
    paddingHorizontal: 14,
  },
  searchButton: {
    alignItems: 'center',
    backgroundColor: '#d6b65a',
    borderRadius: 8,
    justifyContent: 'center',
    minHeight: 50,
    minWidth: 96,
    paddingHorizontal: 16,
  },
  searchButtonText: {
    color: '#10140f',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0,
  },
  statusRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  message: {
    color: '#566050',
    flex: 1,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0,
  },
  clearButton: {
    alignSelf: 'flex-start',
    borderColor: '#cbd2c1',
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  clearButtonText: {
    color: '#465041',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0,
  },
  results: {
    gap: 12,
    paddingHorizontal: 14,
    paddingTop: 14,
  },
  playerCard: {
    backgroundColor: '#ffffff',
    borderColor: '#d9ddcf',
    borderRadius: 8,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },
  playerCardCompact: {
    gap: 10,
    padding: 8,
  },
  cardImageWrap: {
    alignItems: 'center',
    backgroundColor: '#171d14',
    borderRadius: 8,
    justifyContent: 'center',
    minHeight: 176,
    overflow: 'hidden',
    width: 124,
  },
  cardImageWrapCompact: {
    minHeight: 150,
    width: 104,
  },
  cardImage: {
    height: 172,
    width: 120,
  },
  cardImageCompact: {
    height: 146,
    width: 102,
  },
  cardFallback: {
    alignItems: 'center',
    backgroundColor: '#d7b859',
    borderColor: '#8d6e1d',
    borderRadius: 8,
    borderWidth: 1,
    height: 172,
    justifyContent: 'space-between',
    overflow: 'hidden',
    padding: 10,
    position: 'relative',
    width: 120,
  },
  cardFallbackCompact: {
    height: 146,
    padding: 8,
    width: 102,
  },
  cardAccentTop: {
    height: 34,
    left: -18,
    opacity: 0.16,
    position: 'absolute',
    right: -18,
    top: 34,
    transform: [{ rotate: '-14deg' }],
  },
  cardAccentBottom: {
    bottom: 0,
    height: 8,
    left: 0,
    opacity: 0.9,
    position: 'absolute',
    right: 0,
  },
  fallbackHeader: {
    alignSelf: 'stretch',
    zIndex: 1,
  },
  fallbackOverall: {
    color: '#11140f',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 0,
  },
  fallbackOverallCompact: {
    fontSize: 22,
  },
  fallbackPosition: {
    color: '#11140f',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0,
    marginTop: -2,
  },
  fallbackPositionCompact: {
    fontSize: 11,
  },
  faceImage: {
    height: 78,
    width: 78,
  },
  faceImageCompact: {
    height: 52,
    width: 52,
  },
  faceFrame: {
    alignItems: 'center',
    height: 78,
    justifyContent: 'center',
    width: 86,
    zIndex: 1,
  },
  faceFrameCompact: {
    height: 52,
    width: 64,
  },
  facePlaceholder: {
    alignItems: 'center',
    backgroundColor: '#11140f',
    borderRadius: 8,
    height: 66,
    justifyContent: 'center',
    width: 66,
  },
  facePlaceholderCompact: {
    height: 48,
    width: 48,
  },
  facePlaceholderText: {
    color: '#f8faf4',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0,
  },
  facePlaceholderTextCompact: {
    fontSize: 12,
  },
  fallbackPromo: {
    borderRadius: 6,
    borderWidth: 1,
    maxWidth: '100%',
    paddingHorizontal: 6,
    paddingVertical: 3,
    zIndex: 1,
  },
  fallbackPromoText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  fallbackName: {
    color: '#11140f',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 0,
    textAlign: 'center',
    zIndex: 1,
  },
  fallbackNameCompact: {
    fontSize: 11,
  },
  playerInfo: {
    flex: 1,
    minWidth: 0,
  },
  playerTopLine: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  nameBlock: {
    flex: 1,
    minWidth: 0,
  },
  playerName: {
    color: '#161b13',
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: 0,
  },
  playerMeta: {
    color: '#465041',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0,
    marginTop: 3,
  },
  promoPill: {
    alignSelf: 'flex-start',
    borderRadius: 6,
    borderWidth: 1,
    marginTop: 7,
    maxWidth: '100%',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  promoPillText: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  ratingBox: {
    alignItems: 'center',
    backgroundColor: '#10140f',
    borderRadius: 8,
    minWidth: 54,
    paddingHorizontal: 8,
    paddingVertical: 7,
  },
  ratingValue: {
    color: '#f4d06f',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 0,
  },
  ratingLabel: {
    color: '#f9faf5',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0,
  },
  playerSubMeta: {
    color: '#697263',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0,
    marginTop: 6,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  statBox: {
    alignItems: 'center',
    backgroundColor: '#f1f3ec',
    borderRadius: 8,
    flexBasis: '31%',
    flexGrow: 1,
    minHeight: 48,
    paddingVertical: 6,
  },
  statDot: {
    borderRadius: 4,
    height: 6,
    marginBottom: 2,
    width: 22,
  },
  statValue: {
    color: '#161b13',
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 0,
  },
  statLabel: {
    color: '#626b5d',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0,
  },
  detailRow: {
    borderColor: '#e3e7dc',
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 8,
    marginTop: 10,
    paddingTop: 9,
  },
  detailItem: {
    flex: 1,
    minWidth: 0,
  },
  detailLabel: {
    color: '#697263',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0,
    textTransform: 'uppercase',
  },
  detailValue: {
    color: '#161b13',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0,
    marginTop: 2,
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10,
  },
  tag: {
    backgroundColor: '#e9f3ee',
    borderRadius: 6,
    maxWidth: '100%',
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  tagText: {
    color: '#2d6a4f',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  profileButton: {
    borderColor: '#10140f',
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  profileButtonText: {
    color: '#10140f',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0,
  },
  secondaryButton: {
    backgroundColor: '#edf0e6',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  secondaryButtonText: {
    color: '#465041',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 0,
  },
  pressed: {
    opacity: 0.78,
  },
});
