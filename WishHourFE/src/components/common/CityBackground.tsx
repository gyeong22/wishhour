import type { ReactNode } from 'react';

type BuildingSpec = {
  className: string;
  bodyClassName: string;
  windowClassName: string;
  withTopBlock?: boolean;
  zIndex?: number;
  left?: string;
  right?: string;
  bottom?: string;
  windowCols?: number;
  windowRows?: number;
  windowLeft?: string;
  windowRight?: string;
  windowTop?: string;
  windowGapX?: string;
  windowGapY?: string;
  windowCellWidth?: string;
  windowCellHeight?: string;
  leftWing?: {
    width: string;
    height: string;
    left: string;
    bottom: string;
  };
  rightWing?: {
    width: string;
    height: string;
    right: string;
    bottom: string;
  };
};

type BuildingPairSpec = {
  left?: string;
  right?: string;
  bottom?: string;
  width: string;
  front: BuildingSpec;
  back: BuildingSpec;
};

type CityBackgroundProps = {
  children?: ReactNode;
  contentClassName?: string;
  fixedToViewport?: boolean;
};

const backBuildings: BuildingSpec[] = [
  {
    className: 'h-[290px] w-[84px]',
    bodyClassName: 'bg-building-back',
    windowClassName: 'bg-window-back',
    left: '2.5%',
    bottom: '0%',
    windowCols: 6,
    windowRows: 15,
    windowLeft: '15px',
    windowRight: '5px',
    windowTop: '10px',
    windowGapX: '5px',
    windowGapY: '10px',
    windowCellWidth: '12px',
    windowCellHeight: '9px',
    leftWing: {
      width: '20px',
      height: '62%',
      left: '-15px',
      bottom: '0%',
    },
    rightWing: {
      width: '10px',
      height: '84%',
      right: '-5px',
      bottom: '0%',
    },
  },
  {
    className: 'h-[290px] w-[80px]',
    bodyClassName: 'bg-building-back',
    windowClassName: 'bg-window-back',
    zIndex: 2,
    left: '22%',
    bottom: '0%',
    windowCols: 6,
    windowRows: 15,
    windowLeft: '17px',
    windowRight: '5px',
    windowTop: '15px',
    windowGapX: '5px',
    windowGapY: '10px',
    windowCellWidth: '12px',
    windowCellHeight: '9px',
  },
  {
    className: 'h-[310px] w-[84px]',
    bodyClassName: 'bg-building-back',
    windowClassName: 'bg-window-back',
    left: '26.5%',
    bottom: '0%',
    windowCols: 6,
    windowRows: 15,
    windowLeft: '15px',
    windowRight: '5px',
    windowTop: '10px',
    windowGapX: '5px',
    windowGapY: '10px',
    windowCellWidth: '12px',
    windowCellHeight: '9px',
    leftWing: {
      width: '20px',
      height: '62%',
      left: '-15px',
      bottom: '0%',
    },
    rightWing: {
      width: '10px',
      height: '84%',
      right: '-5px',
      bottom: '0%',
    },
  },
  {
    className: 'h-[210px] w-[84px]',
    bodyClassName: 'bg-building-back',
    windowClassName: 'bg-window-back',
    left: '37%',
    bottom: '0%',
    windowCols: 6,
    windowRows: 15,
    windowLeft: '15px',
    windowRight: '5px',
    windowTop: '10px',
    windowGapX: '5px',
    windowGapY: '10px',
    windowCellWidth: '12px',
    windowCellHeight: '9px',
    leftWing: {
      width: '20px',
      height: '62%',
      left: '-15px',
      bottom: '0%',
    },
    rightWing: {
      width: '10px',
      height: '84%',
      right: '-5px',
      bottom: '0%',
    },
  },
];

const midBuildingPairs: BuildingPairSpec[] = [
  {
    left: '11%',
    bottom: '0%',
    width: '228px',
    front: {
      className: 'h-[176px] w-[180px]',
      bodyClassName: 'bg-building-mid',
      windowClassName: 'bg-window-mid',
      withTopBlock: true,
      left: '0px',
      bottom: '0%',
      windowCols: 6,
      windowRows: 7,
      windowLeft: '18px',
      windowRight: '36px',
      windowTop: '24px',
      windowGapX: '9px',
      windowGapY: '12px',
      windowCellWidth: '10px',
      windowCellHeight: '14px',
    },
    back: {
      className: 'h-[160px] w-[132px]',
      bodyClassName: 'bg-building-mid',
      windowClassName: 'bg-window-mid',
      left: '124px',
      bottom: '0%',
      windowCols: 6,
      windowRows: 5,
      windowLeft: '18px',
      windowRight: '20px',
      windowTop: '22px',
      windowGapX: '12px',
      windowGapY: '14px',
      windowCellWidth: '10px',
      windowCellHeight: '14px',
    },
  },
  {
    left: '33%',
    bottom: '0%',
    width: '228px',
    front: {
      className: 'h-[176px] w-[180px]',
      bodyClassName: 'bg-building-mid',
      windowClassName: 'bg-window-mid',
      withTopBlock: true,
      left: '0px',
      bottom: '0%',
      windowCols: 6,
      windowRows: 7,
      windowLeft: '18px',
      windowRight: '36px',
      windowTop: '24px',
      windowGapX: '9px',
      windowGapY: '12px',
      windowCellWidth: '10px',
      windowCellHeight: '14px',
    },
    back: {
      className: 'h-[160px] w-[132px]',
      bodyClassName: 'bg-building-mid',
      windowClassName: 'bg-window-mid',
      left: '124px',
      bottom: '0%',
      windowCols: 6,
      windowRows: 5,
      windowLeft: '18px',
      windowRight: '20px',
      windowTop: '22px',
      windowGapX: '12px',
      windowGapY: '14px',
      windowCellWidth: '10px',
      windowCellHeight: '14px',
    },
  },
];

const midSingleBuildings: BuildingSpec[] = [
  {
    className: 'h-[116px] w-[160px]',
    bodyClassName: 'bg-building-mid',
    windowClassName: 'bg-window-mid',
    withTopBlock: true,
    left: '56%',
    bottom: '0%',
    windowCols: 6,
    windowRows: 4,
    windowLeft: '18px',
    windowRight: '20px',
    windowTop: '20px',
    windowGapX: '9px',
    windowGapY: '12px',
    windowCellWidth: '10px',
    windowCellHeight: '14px',
  },
  {
    className: 'h-[182px] w-[160px]',
    bodyClassName: 'bg-building-mid',
    windowClassName: 'bg-window-mid',
    withTopBlock: true,
    right: '11%',
    bottom: '0%',
    windowCols: 6,
    windowRows: 6,
    windowLeft: '25px',
    windowRight: '20px',
    windowTop: '24px',
    windowGapX: '12px',
    windowGapY: '14px',
    windowCellWidth: '8px',
    windowCellHeight: '14px',
  },
];

const stars = [
  { top: '8%', left: '2%' },
  { top: '12%', left: '15%' },
  { top: '6%', left: '29%' },
  { top: '10%', left: '44%' },
  { top: '14%', left: '61%' },
  { top: '5%', left: '76%' },
  { top: '9%', left: '92%' },
  { top: '24%', left: '8%' },
  { top: '19%', left: '23%' },
  { top: '28%', left: '39%' },
  { top: '22%', left: '58%' },
  { top: '31%', left: '71%' },
  { top: '26%', left: '88%' },
  { top: '42%', left: '14%' },
  { top: '38%', left: '28%' },
  { top: '45%', left: '53%' },
  { top: '39%', left: '67%' },
  { top: '47%', left: '84%' },
];

type BuildingProps = BuildingSpec;

function Building({
  className,
  bodyClassName,
  windowClassName,
  withTopBlock = false,
  zIndex,
  left,
  right,
  bottom = '0%',
  windowCols = 6,
  windowRows = 7,
  windowLeft = '16px',
  windowRight = '16px',
  windowTop = '22px',
  windowGapX = '10px',
  windowGapY = '12px',
  windowCellWidth = '10px',
  windowCellHeight = '14px',
  leftWing,
  rightWing,
}: BuildingProps) {
  return (
    <div className={`absolute ${className}`} style={{ zIndex, left, right, bottom }}>
      {leftWing ? (
        <div
          className={`absolute rounded-t-[6px] ${bodyClassName}`}
          style={{
            width: leftWing.width,
            height: leftWing.height,
            left: leftWing.left,
            bottom: leftWing.bottom,
          }}
        />
      ) : null}
      {rightWing ? (
        <div
          className={`absolute rounded-t-[6px] ${bodyClassName}`}
          style={{
            width: rightWing.width,
            height: rightWing.height,
            right: rightWing.right,
            bottom: rightWing.bottom,
          }}
        />
      ) : null}
      <div
        className={`absolute inset-x-0 bottom-0 h-full overflow-hidden rounded-t-[6px] ${bodyClassName}`}
      />
      {withTopBlock && (
        <div
          className={`absolute bottom-full left-[18%] h-[10%] w-[28%] rounded-t-[6px] ${bodyClassName}`}
        />
      )}
      <div
        className="absolute bottom-0 grid"
        style={{
          top: windowTop,
          left: windowLeft,
          right: windowRight,
          gridTemplateColumns: `repeat(${windowCols}, minmax(0, ${windowCellWidth}))`,
          gridAutoRows: windowCellHeight,
          columnGap: windowGapX,
          rowGap: windowGapY,
        }}
      >
        {Array.from({ length: windowCols * windowRows }).map((_, index) => (
          <span key={index} className={windowClassName} />
        ))}
      </div>
    </div>
  );
}

function BuildingPair({ left, right, bottom = '0%', width, front, back }: BuildingPairSpec) {
  return (
    <div className="absolute" style={{ left, right, bottom, width }}>
      <Building {...back} />
      <Building {...front} />
    </div>
  );
}

export default function CityBackground({
  children,
  contentClassName = '',
  fixedToViewport = false,
}: CityBackgroundProps) {
  const backgroundLayerClass = fixedToViewport
    ? 'pointer-events-none fixed inset-0'
    : 'pointer-events-none absolute inset-0';
  const skylineLayerClass = fixedToViewport
    ? 'pointer-events-none fixed inset-x-0 bottom-0 h-[340px]'
    : 'pointer-events-none absolute inset-x-0 bottom-0 h-[340px]';

  return (
    <div
      className="relative min-h-screen overflow-hidden font-ui"
      style={{
        background: 'linear-gradient(180deg, #453967 24%, #8A688D 100%)',
      }}
    >
      <div className={backgroundLayerClass}>
        {stars.map((star, index) => (
          <span
            key={`${star.top}-${star.left}-${index}`}
            className="absolute h-1 w-1 bg-text-white opacity-80"
            style={{ top: star.top, left: star.left }}
          />
        ))}
      </div>

      {children ? <div className={`relative z-10 ${contentClassName}`}>{children}</div> : null}

      <div className={skylineLayerClass}>
        <div className="absolute inset-0 opacity-70">
          {backBuildings.map((building, index) => (
            <Building key={`back-${index}`} {...building} />
          ))}
        </div>

        <div className="absolute inset-0">
          {midBuildingPairs.map((pair, index) => (
            <BuildingPair key={`mid-pair-${index}`} {...pair} />
          ))}
          {midSingleBuildings.map((building, index) => (
            <Building key={`mid-single-${index}`} {...building} />
          ))}
        </div>
      </div>
    </div>
  );
}
