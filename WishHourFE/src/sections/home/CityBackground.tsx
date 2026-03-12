type BuildingData = {
  left?: string;
  right?: string;
  width: string;
  height: string;
  color: string;

  windows?: {
    cols: number;
    rows: number;
    size: number;
    gap: number;
    color: string;
    top: number;
    left: number;
  };
  topBlock?: {
    width: string;
    height: string;
    offsetX: string;
  };
};

const backgroundBuildings: BuildingData[] = [
  {
    left: '0%',
    width: '14%',
    height: '46%',
    color: '#74678B',
    windows: {
      cols: 4,
      rows: 5,
      size: 10,
      gap: 10,
      color: '#9B8FAE',
      top: 18,
      left: 18,
    },
    topBlock: {
      width: '58%',
      height: '18%',
      offsetX: '22%',
    },
  },
  {
    left: '12%',
    width: '10%',
    height: '38%',
    color: '#6D6184',
    windows: {
      cols: 3,
      rows: 4,
      size: 10,
      gap: 10,
      color: '#9387A8',
      top: 22,
      left: 18,
    },
  },
  {
    left: '29%',
    width: '13%',
    height: '60%',
    color: '#7B6E91',
    windows: {
      cols: 5,
      rows: 5,
      size: 10,
      gap: 10,
      color: '#9D90B0',
      top: 20,
      left: 20,
    },
  },
  {
    left: '64%',
    width: '13%',
    height: '60%',
    color: '#75688C',
    windows: {
      cols: 5,
      rows: 5,
      size: 10,
      gap: 10,
      color: '#9C8FAF',
      top: 22,
      left: 18,
    },
    topBlock: {
      width: '60%',
      height: '16%',
      offsetX: '40%',
    },
  },
  {
    left: '76%',
    width: '13%',
    height: '65%',
    color: '#7F7396',
    windows: {
      cols: 5,
      rows: 6,
      size: 10,
      gap: 10,
      color: '#A194B4',
      top: 18,
      left: 18,
    },
  },
  {
    right: '-1%',
    width: '6%',
    height: '44%',
    color: '#6F6386',
    windows: {
      cols: 2,
      rows: 4,
      size: 10,
      gap: 10,
      color: '#9589A8',
      top: 22,
      left: 16,
    },
  },
];

function Building({ data }: { data: BuildingData }) {
  const windows = data.windows;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 0,
        left: data.left,
        right: data.right,
        width: data.width,
        height: data.height,
        background: data.color,
      }}
    >
      {data.topBlock && (
        <div
          style={{
            position: 'absolute',
            bottom: '100%',
            left: data.topBlock.offsetX,
            width: data.topBlock.width,
            height: data.topBlock.height,
            background: data.color,
          }}
        />
      )}

      {windows && (
        <div
          style={{
            position: 'absolute',
            top: windows.top,
            left: windows.left,
            display: 'grid',
            gridTemplateColumns: `repeat(${windows.cols}, ${windows.size}px)`,
            gap: `${windows.gap}px`,
          }}
        >
          {Array.from({ length: windows.cols * windows.rows }).map((_, index) => (
            <div
              key={index}
              style={{
                width: windows.size,
                height: windows.size + 8,
                background: windows.color,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CityBackground() {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 1,
        overflow: 'hidden',
      }}
    >
      {/* 별 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
  'radial-gradient(rgba(255,255,255,0.8) 1.3px, transparent 1.3px)',
backgroundSize: '210px 210px',
opacity: 0.75,
        }}
      />

      {/* 배경 빌딩 레이어 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
        }}
      >
        {backgroundBuildings.map((building, index) => (
          <Building key={index} data={building} />
        ))}
      </div>

      {/* 바닥 */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: '100%',
          height: '13%',
          background: '#4B4460',
        }}
      />
    </div>
  );
}