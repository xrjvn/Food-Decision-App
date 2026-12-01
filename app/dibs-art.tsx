import type { Craving } from "./meals";

import { foodIconColors, foodIconFor, type FoodIcon } from "./dibs-food-icons";

export function DibsArt({ meal, craving, cuisine, small = false }: {
  meal: string; craving?: Craving; cuisine?: string; small?: boolean;
}) {
  const icon = foodIconFor(meal, craving, cuisine);
  const shapes: Record<FoodIcon, React.ReactNode> = {
    burger: <>
      <path d="M45 75c0-28 25-47 55-47s55 19 55 47z" fill="#EE8843" />
      <path d="M51 77h98l-12 17-19-9-19 9-21-8-17 9z" fill="#FBD258" />
      <path d="M48 98c12-8 18 7 31 1s22-6 34 0 22-8 39-1" fill="none" stroke="#54895E" strokeWidth="9" />
      <path d="M46 112h108" stroke="#713925" strokeWidth="12" strokeLinecap="round" />
      <path d="M48 120h104c-3 17-11 24-25 24H73c-14 0-22-7-25-24z" fill="#EE8843" />
      <path d="m80 44 6 4m29-5-4 5m24 7-5 4m-62-2 6 2" stroke="#FFF5D5" strokeWidth="3" strokeLinecap="round" />
    </>,
    pizza: <>
      <path d="M46 50c28-26 81-23 111 6l-55 92z" fill="#FBD269" />
      <path d="M46 50c28-26 81-23 111 6" stroke="#C76837" strokeWidth="13" fill="none" strokeLinecap="round" />
      <path d="m59 61 43 72 44-67" fill="none" stroke="#F09746" strokeWidth="5" />
      <g fill="#C74A37"><circle cx="80" cy="66" r="8" /><circle cx="117" cy="72" r="9" /><circle cx="99" cy="104" r="8" /></g>
      <path d="m99 61 7 5m19 23 4-5m-40 5 5 5" stroke="#477A4C" strokeWidth="4" strokeLinecap="round" />
    </>,
    noodle: <>
      <path d="M44 85c2-27 29-45 57-45 32 0 57 20 58 46z" fill="#F2B35E" />
      <path d="M49 76c21 3 11-24 32-25s8 24 28 24 13-21 31-12" stroke="#FFE6A8" fill="none" strokeWidth="5" strokeLinecap="round" />
      <path d="m120 46 49-29m-39 38 47-25" stroke="#693D31" strokeWidth="4" strokeLinecap="round" />
      <path d="M40 85h120c-5 31-22 53-60 53S45 116 40 85z" fill="#478C79" />
      <path d="M48 89h103m-72 45h42" stroke="#286454" strokeWidth="5" strokeLinecap="round" />
      <path d="m55 70 9-5m72 11 11-8m-54-5 11 5" stroke="#448354" strokeWidth="5" strokeLinecap="round" />
    </>,
    wrap: <>
      <path d="M59 133 116 42c8-14 43 5 42 22l-48 82c-10 17-43 6-51-13z" fill="#EAAE6D" />
      <path d="M47 122 92 48l29 13-39 80c-11 12-37-3-35-19z" fill="#F4CA8F" />
      <path d="M93 48c11-18 34-17 43-10 6 5-4 18-15 23z" fill="#528653" />
      <path d="M115 50c13-18 39-8 44 8 3 10-15 20-24 16z" fill="#467F57" />
      <path d="m115 53 7 2m17 2 7 6" stroke="#E65B46" strokeWidth="6" strokeLinecap="round" />
      <path d="m56 115 30 12m31-34 21 15" stroke="#C98445" strokeWidth="3" />
    </>,
    sushi: <>
      <path d="M45 68c0-17 19-28 48-28s49 11 49 28v42c0 16-21 28-49 28s-48-12-48-28z" fill="#2D594D" />
      <ellipse cx="93" cy="68" rx="48" ry="28" fill="#F5EACF" />
      <ellipse cx="93" cy="68" rx="19" ry="12" fill="#EB815A" />
      <path d="M107 95c0-14 13-25 32-25s32 11 32 25v30c0 14-13 24-32 24s-32-10-32-24z" fill="#286153" />
      <ellipse cx="139" cy="95" rx="32" ry="25" fill="#FFF0D7" />
      <ellipse cx="139" cy="95" rx="14" ry="11" fill="#77A057" />
      <path d="m110 35 40-16m-34 22 40-15" stroke="#7D5040" strokeWidth="3.5" strokeLinecap="round" />
    </>,
    chicken: <>
      <path d="M81 105c-14 0-32-10-37-27-7-28 14-48 43-46 28 2 42 26 33 51-3 9-11 19-18 25l16 19c13-5 25 3 22 13-2 7-10 10-18 7-6 6-15 5-19-1-3-5-3-10 0-15z" fill="#E88136" />
      <path d="M106 111l12 16c13-5 25 3 22 13-2 7-10 10-18 7-6 6-15 5-19-1-3-5-3-10 0-15l-10-13z" fill="#FFF0D6" />
      <path d="m64 53 4 4m22-9-3 5m15 12 5-4m-45 15 5-3m22 18 5-6" stroke="#FBC66F" strokeWidth="5" strokeLinecap="round" />
      <path d="M131 63c8-9 18-12 28-8l-1 19c-13 4-22 1-27-11z" fill="#F6BA48" />
    </>,
    sandwich: <>
      <path d="M42 105 91 40c6-7 12-7 19 0l51 67z" fill="#DB8A47" />
      <path d="M50 100 98 43l52 58z" fill="#F5C98B" />
      <path d="M42 106h120l-12 10H52z" fill="#508759" />
      <path d="M47 115h111l-9 10H57z" fill="#DB5848" />
      <path d="M52 124h101l-18 17H68z" fill="#DE924F" />
      <path d="m88 66 5-5m14 20 4 4m-34 7 4-3" stroke="#C68651" strokeWidth="4" strokeLinecap="round" />
    </>,
    drink: <>
      <path d="m103 59 22-44 8 4-20 43" fill="#E86053" />
      <path d="M60 55h80l-10 83c-1 5-5 8-10 8H81c-5 0-9-3-10-8z" fill="#D49367" />
      <path d="M65 63c19-7 36 8 69 1l-3 21H68z" fill="#F4C48E" />
      <path d="M55 52h90v11H55z" fill="#FFF0D5" />
      <g fill="#583845"><circle cx="85" cy="118" r="6" /><circle cx="109" cy="127" r="6" /><circle cx="117" cy="106" r="5" /><circle cx="94" cy="136" r="4" /></g>
    </>,
    cookie: <>
      <circle cx="108" cy="92" r="55" fill="#D38849" />
      <circle cx="92" cy="86" r="55" fill="#F1B66F" />
      <path d="M115 32c-4 12 1 24 17 30l13 3-1-18-15-15z" fill="var(--art-blob)" />
      <g fill="#784638"><circle cx="72" cy="54" r="6" /><circle cx="96" cy="76" r="7" /><circle cx="58" cy="91" r="5" /><circle cx="86" cy="111" r="7" /><circle cx="121" cy="104" r="6" /></g>
    </>,
    rice: <>
      <path d="M42 92c1-29 28-53 58-53 29 0 55 25 58 53" fill="#FFFADE" />
      <path d="M41 87h118c-5 31-24 49-59 49S47 118 41 87z" fill="#548F78" />
      <path d="M51 94h98m-67 42h36" stroke="#2D6656" strokeWidth="5" strokeLinecap="round" />
      <path d="m70 72 11-7m10 12 9-5m10-15 9 8m9 14 8-7" stroke="#D9A248" strokeWidth="5" strokeLinecap="round" />
      <circle cx="89" cy="55" r="4" fill="#548F55" /><circle cx="121" cy="73" r="4" fill="#548F55" />
    </>,
    shawarma: <>
      <path d="M44 102C52 77 84 57 113 64l27 12-25 56c-37 10-68-4-71-30z" fill="#E8A561" />
      <path d="M50 94c19-19 36-25 65-22l18 8-15 21c-19-6-40-4-58 6z" fill="#5B9257" />
      <path d="M61 98c17-11 37-11 54-5" stroke="#B95642" strokeWidth="7" fill="none" strokeLinecap="round" />
      <path d="M103 65 150 42m-39 34 48-21" stroke="#684234" strokeWidth="4" strokeLinecap="round" />
      <path d="m119 55 13-10 8 10-12 10zm15 6 11-8 9 10-11 9z" fill="#AB5235" />
      <path d="m57 115 16 6m18 1 15 2" stroke="#BC773D" strokeWidth="3" strokeLinecap="round" />
    </>,
    curry: <>
      <ellipse cx="100" cy="89" rx="60" ry="38" fill="#3E806D" />
      <ellipse cx="100" cy="83" rx="54" ry="30" fill="#DD6A3C" />
      <path d="M62 84c10-10 23-12 43-4s30 4 34-3M80 96c13-3 28 6 42 1" stroke="#FFC77C" fill="none" strokeWidth="4" strokeLinecap="round" />
      <path d="m83 70 9 6m29-13 6 6m-14 20 8-4" stroke="#548758" strokeWidth="6" strokeLinecap="round" />
      <path d="M43 98c9 26 28 39 57 39 32 0 49-15 57-39-20 16-94 16-114 0z" fill="#548F78" />
      <path d="m129 59 31-30" stroke="#724332" strokeWidth="4" strokeLinecap="round" />
    </>,
    breakfast: <>
      <ellipse cx="100" cy="100" rx="63" ry="39" fill="#F8F7EC" stroke="#CC9C70" strokeWidth="4" />
      <path d="M56 101c-8-11 2-21 12-25 12-5 10-12 24-14 17-3 19 8 26 13 12 9 8 21-1 27-9 7-21 2-33 8-10 5-22 2-28-9z" fill="#FFFDF0" stroke="#D4C3A5" strokeWidth="2" />
      <circle cx="88" cy="85" r="13" fill="#EAA438" />
      <path d="M113 113c12-9 20-11 32-9m-23 16c10-6 19-10 31-9" stroke="#A64E37" strokeWidth="6" strokeLinecap="round" />
    </>,
    snack: <>
      <path d="m55 42 14-4 17 68-14 3zm27-9 15-2 7 76-15 2zm23 6 14 1-5 70-15-1zm24-8 15 4-15 73-15-3zm18 21 13 6-24 60-14-6z" fill="#F5B747" />
      <path d="M57 80c20 10 65 11 91 0l-16 63H73z" fill="#D95745" />
      <path d="M69 96h68" stroke="#F47958" strokeWidth="4" strokeLinecap="round" />
      <path d="m99 108 4-7 4 7 8 3-8 3-4 7-4-7-8-3z" fill="#FFF0C8" />
    </>,
    coffee: <>
      <ellipse cx="94" cy="134" rx="57" ry="10" fill="#D5AC87" />
      <path d="M55 60h68v45c0 17-13 27-34 27s-34-10-34-27z" fill="#F7EDE0" stroke="#996447" strokeWidth="3" />
      <path d="M124 77h10c19 0 20 27-1 29h-10" fill="none" stroke="#996447" strokeWidth="7" />
      <ellipse cx="89" cy="60" rx="34" ry="12" fill="#8E5036" />
      <path d="M75 39c-7-6 6-9 1-15m18 11c-6-6 7-10 2-16" stroke="#A47461" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M142 111a17 17 0 1 1 0 34 17 17 0 0 1 0-34zm0 10a7 7 0 1 0 0 14 7 7 0 0 0 0-14z" fill="#E47977" fillRule="evenodd" />
    </>,
    dessert: <>
      <path d="m73 84 27 64 29-64z" fill="#D18A46" />
      <path d="m83 91 26 36m1-34-16 34m-3-32 23 20" stroke="#F0B969" strokeWidth="3" />
      <path d="M64 86c0-6 4-12 9-15-1-18 11-32 29-32 17 0 31 13 30 31 7 3 11 9 10 16z" fill="#D96E94" />
      <circle cx="104" cy="38" r="9" fill="#AE3F59" />
      <path d="m82 67 6 4m20-9 5 5m10 8 5-3" stroke="#FFDEB8" strokeWidth="3" strokeLinecap="round" />
    </>,
    dumpling: <>
      <path d="M42 105c4-24 19-42 39-42s35 18 39 42c-17 23-61 23-78 0z" fill="#F4BE82" stroke="#A95834" strokeWidth="4" />
      <path d="M75 112c4-25 23-44 44-44s37 19 40 44c-19 23-65 23-84 0z" fill="#FBD49D" stroke="#A95834" strokeWidth="4" />
      <path d="M57 95q18-29 30-18m8 26q16-27 31-23m-18 19 12-14m3 18 11-14" fill="none" stroke="#BB704C" strokeWidth="4" strokeLinecap="round" />
      <path d="M53 130h91" stroke="#8C5539" strokeWidth="5" strokeLinecap="round" />
    </>,
    soup: <>
      <path d="M48 90c3 29 20 49 52 49s49-20 52-49z" fill="#4988A2" />
      <ellipse cx="100" cy="89" rx="53" ry="18" fill="#F8AE67" stroke="#38677E" strokeWidth="5" />
      <path d="M72 49c-12-9 8-13 0-24m26 22c-11-8 9-16 0-26m27 29c-12-9 8-13 0-24" stroke="#416F82" fill="none" strokeWidth="4" strokeLinecap="round" />
      <path d="m75 89 10-4m17 10 11-6m9-8 7 4" stroke="#478654" strokeWidth="5" strokeLinecap="round" />
      <path d="M78 139h44" stroke="#38677E" strokeWidth="5" strokeLinecap="round" />
    </>,
    plate: <>
      <ellipse cx="100" cy="98" rx="58" ry="40" fill="#F8FBFF" stroke="#54788D" strokeWidth="4" />
      <ellipse cx="100" cy="98" rx="39" ry="26" fill="none" stroke="#9BB3C2" strokeWidth="3" />
      <path d="M27 54v24c0 6 3 9 7 9v29m-7-62h-5v24m12-24v33m137-33c-7 4-9 21-6 26h7v36" stroke="#54788D" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </>,
  };
  return (
    <svg className={small ? "dibs-art dibs-art-small" : "dibs-art"} data-craving={craving} data-food-icon={icon} viewBox="0 0 200 170" aria-hidden="true" style={{ "--art-blob": foodIconColors[icon] } as React.CSSProperties}>
      <path d="M34 50C60 14 119 13 154 39c41 30 30 99-11 113-43 15-115 5-124-34-6-24 1-45 15-68z" fill="var(--art-blob)" />
      <ellipse cx="104" cy="148" rx="57" ry="7" fill="#1A1412" opacity=".09" />
      {shapes[icon]}
      <path d="M24 39v14m-7-7h14m143 62v12m-6-6h12" fill="none" stroke="#1A1412" strokeWidth="2" strokeLinecap="round" opacity=".45" />
    </svg>
  );
}
