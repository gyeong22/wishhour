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
    className: 'h-[20.14vw] w-[5.83vw]',
    bodyClassName: 'bg-building-back',
    windowClassName: 'bg-window-back',
    left: '2.5%',
    bottom: '0%',
    windowCols: 6,
    windowRows: 15,
    windowLeft: '1.04vw',
    windowRight: '0.35vw',
    windowTop: '0.69vw',
    windowGapX: '0.35vw',
    windowGapY: '0.69vw',
    windowCellWidth: '0.83vw',
    windowCellHeight: '0.63vw',
    leftWing: {
      width: '1.39vw',
      height: '62%',
      left: '-1.04vw',
      bottom: '0%',
    },
    rightWing: {
      width: '0.69vw',
      height: '84%',
      right: '-0.35vw',
      bottom: '0%',
    },
  },
  {
    className: 'h-[20.14vw] w-[5.56vw]',
    bodyClassName: 'bg-building-back',
    windowClassName: 'bg-window-back',
    zIndex: 2,
    left: '22%',
    bottom: '0%',
    windowCols: 6,
    windowRows: 15,
    windowLeft: '1.18vw',
    windowRight: '0.35vw',
    windowTop: '1.04vw',
    windowGapX: '0.35vw',
    windowGapY: '0.69vw',
    windowCellWidth: '0.83vw',
    windowCellHeight: '0.63vw',
  },
  {
    className: 'h-[21.53vw] w-[5.83vw]',
    bodyClassName: 'bg-building-back',
    windowClassName: 'bg-window-back',
    left: '26.5%',
    bottom: '0%',
    windowCols: 6,
    windowRows: 15,
    windowLeft: '1.04vw',
    windowRight: '0.35vw',
    windowTop: '0.69vw',
    windowGapX: '0.35vw',
    windowGapY: '0.69vw',
    windowCellWidth: '0.83vw',
    windowCellHeight: '0.63vw',
    leftWing: {
      width: '1.39vw',
      height: '62%',
      left: '-1.04vw',
      bottom: '0%',
    },
    rightWing: {
      width: '0.69vw',
      height: '84%',
      right: '-0.35vw',
      bottom: '0%',
    },
  },
  {
    className: 'h-[14.58vw] w-[5.83vw]',
    bodyClassName: 'bg-building-back',
    windowClassName: 'bg-window-back',
    left: '37%',
    bottom: '0%',
    windowCols: 6,
    windowRows: 15,
    windowLeft: '1.04vw',
    windowRight: '0.35vw',
    windowTop: '0.69vw',
    windowGapX: '0.35vw',
    windowGapY: '0.69vw',
    windowCellWidth: '0.83vw',
    windowCellHeight: '0.63vw',
    leftWing: {
      width: '1.39vw',
      height: '62%',
      left: '-1.04vw',
      bottom: '0%',
    },
    rightWing: {
      width: '0.69vw',
      height: '84%',
      right: '-0.35vw',
      bottom: '0%',
    },
  },
];

const midBuildingPairs: BuildingPairSpec[] = [
  {
    left: '11%',
    bottom: '0%',
    width: '15.83vw',
    front: {
      className: 'h-[12.22vw] w-[12.5vw]',
      bodyClassName: 'bg-building-mid',
      windowClassName: 'bg-window-mid',
      withTopBlock: true,
      left: '0',
      bottom: '0%',
      windowCols: 6,
      windowRows: 7,
      windowLeft: '1.25vw',
      windowRight: '2.5vw',
      windowTop: '1.67vw',
      windowGapX: '0.63vw',
      windowGapY: '0.83vw',
      windowCellWidth: '0.69vw',
      windowCellHeight: '0.97vw',
    },
    back: {
      className: 'h-[11.11vw] w-[9.17vw]',
      bodyClassName: 'bg-building-mid',
      windowClassName: 'bg-window-mid',
      left: '8.61vw',
      bottom: '0%',
      windowCols: 6,
      windowRows: 5,
      windowLeft: '1.25vw',
      windowRight: '1.39vw',
      windowTop: '1.53vw',
      windowGapX: '0.83vw',
      windowGapY: '0.97vw',
      windowCellWidth: '0.69vw',
      windowCellHeight: '0.97vw',
    },
  },
  {
    left: '33%',
    bottom: '0%',
    width: '15.83vw',
    front: {
      className: 'h-[12.22vw] w-[12.5vw]',
      bodyClassName: 'bg-building-mid',
      windowClassName: 'bg-window-mid',
      withTopBlock: true,
      left: '0',
      bottom: '0%',
      windowCols: 6,
      windowRows: 7,
      windowLeft: '1.25vw',
      windowRight: '2.5vw',
      windowTop: '1.67vw',
      windowGapX: '0.63vw',
      windowGapY: '0.83vw',
      windowCellWidth: '0.69vw',
      windowCellHeight: '0.97vw',
    },
    back: {
      className: 'h-[11.11vw] w-[9.17vw]',
      bodyClassName: 'bg-building-mid',
      windowClassName: 'bg-window-mid',
      left: '8.61vw',
      bottom: '0%',
      windowCols: 6,
      windowRows: 5,
      windowLeft: '1.25vw',
      windowRight: '1.39vw',
      windowTop: '1.53vw',
      windowGapX: '0.83vw',
      windowGapY: '0.97vw',
      windowCellWidth: '0.69vw',
      windowCellHeight: '0.97vw',
    },
  },
];

const midSingleBuildings: BuildingSpec[] = [
  {
    className: 'h-[8.06vw] w-[11.11vw]',
    bodyClassName: 'bg-building-mid',
    windowClassName: 'bg-window-mid',
    withTopBlock: true,
    left: '56%',
    bottom: '0%',
    windowCols: 6,
    windowRows: 4,
    windowLeft: '1.25vw',
    windowRight: '1.39vw',
    windowTop: '1.39vw',
    windowGapX: '0.63vw',
    windowGapY: '0.83vw',
    windowCellWidth: '0.69vw',
    windowCellHeight: '0.97vw',
  },
  {
    className: 'h-[12.64vw] w-[11.11vw]',
    bodyClassName: 'bg-building-mid',
    windowClassName: 'bg-window-mid',
    withTopBlock: true,
    right: '11%',
    bottom: '0%',
    windowCols: 6,
    windowRows: 6,
    windowLeft: '1.74vw',
    windowRight: '1.39vw',
    windowTop: '1.67vw',
    windowGapX: '0.83vw',
    windowGapY: '0.97vw',
    windowCellWidth: '0.56vw',
    windowCellHeight: '0.97vw',
  },
];

const stars = [
  { top: '8%',  left: '2%'  },
  { top: '12%', left: '15%' },
  { top: '6%',  left: '29%' },
  { top: '10%', left: '44%' },
  { top: '14%', left: '61%' },
  { top: '5%',  left: '76%' },
  { top: '9%',  left: '92%' },
  { top: '24%', left: '8%'  },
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
  windowLeft = '1.11vw',
  windowRight = '1.11vw',
  windowTop = '1.53vw',
  windowGapX = '0.69vw',
  windowGapY = '0.83vw',
  windowCellWidth = '0.69vw',
  windowCellHeight = '0.97vw',
  leftWing,
  rightWing,
}: BuildingProps) {
  return (
    <div className={`absolute ${className}`} style={{ zIndex, left, right, bottom }}>
      {leftWing ? (
        <div
          className={`absolute rounded-t-[0.42vw] ${bodyClassName}`}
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
          className={`absolute rounded-t-[0.42vw] ${bodyClassName}`}
          style={{
            width: rightWing.width,
            height: rightWing.height,
            right: rightWing.right,
            bottom: rightWing.bottom,
          }}
        />
      ) : null}
      <div
        className={`absolute inset-x-0 bottom-0 h-full overflow-hidden rounded-t-[0.42vw] ${bodyClassName}`}
      />
      {withTopBlock && (
        <div
          className={`absolute bottom-full left-[18%] h-[10%] w-[28%] rounded-t-[0.42vw] ${bodyClassName}`}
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
    ? 'pointer-events-none fixed inset-x-0 bottom-0 h-[23.61vw]'
    : 'pointer-events-none absolute inset-x-0 bottom-0 h-[23.61vw]';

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
            className="absolute h-[0.28vw] w-[0.28vw] bg-text-white opacity-80"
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
