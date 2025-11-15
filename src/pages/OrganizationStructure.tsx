import Tree from "react-d3-tree";
import { ChevronDown, ChevronRight, Building2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useScrollToTop } from "@/hooks/useScrollToTop";

const treeData = [
  {
    name: "Company ADC",
    children: [
      {
        name: "ZM1",
        children: [
          {
            name: "ABM1",
            children: [
              { name: "MR1" },
              { name: "MR2" },
              { name: "MR3" },
            ],
          },
          {
            name: "ABM2",
            children: [
              { name: "MR4" },
              { name: "MR5" },
            ],
          },
        ],
      },
      {
        name: "ZM2",
        children: [
          {
            name: "ABM3",
            children: [
              { name: "MR6" },
              { name: "MR7" },
            ],
          },
        ],
      },
    ],
  },
];

const renderCustomNode = ({ nodeDatum, toggleNode }: any) => {
  const isParent = nodeDatum.children || nodeDatum._children;

  return (
    <g>
      {/* Node box */}
      <rect
        width="140"
        height="50"
        x="-70"
        y="-25"
        rx="8"
        ry="8"
        fill="hsl(var(--card))"
        stroke="hsl(var(--primary))"
        strokeWidth="1.5"
      />

      {/* Text label */}
      <text
        fill="hsl(var(--foreground))"
        textAnchor="middle"
        alignmentBaseline="middle"
        fontSize="16"
        style={{
          fontFamily: "Arial, sans-serif",
          fontWeight: 300,
        }}
      >
        {nodeDatum.name}
      </text>

      {/* Toggle arrow (only for parents) */}
      {isParent && (
        <foreignObject
          x="45"
          y="-10"
          width="30"
          height="30"
          onClick={(e: any) => {
            e.stopPropagation();
            toggleNode();
          }}
        >
          <div
            style={{
              width: "20px",
              height: "20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            {nodeDatum.children ? (
              <ChevronDown size={16} color="hsl(var(--primary))" />
            ) : (
              <ChevronRight size={16} color="hsl(var(--primary))" />
            )}
          </div>
        </foreignObject>
      )}
    </g>
  );
};

export default function OrganizationStructure() {
  useScrollToTop();
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <Building2 className="h-8 w-8 text-primary" />
            Organization Structure
          </h1>
          <p className="text-muted-foreground mt-2">View the hierarchical structure of your organization</p>
        </div>
      </div>

      {/* Legend */}
      <Card>
        <CardHeader>
          <CardTitle>Hierarchy Legend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-6">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-primary"></div>
              <span className="text-sm text-muted-foreground">Company</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-blue-500"></div>
              <span className="text-sm text-muted-foreground">ZM - Zonal Manager</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-green-500"></div>
              <span className="text-sm text-muted-foreground">ABM - Area Business Manager</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-purple-500"></div>
              <span className="text-sm text-muted-foreground">MR - Medical Representative</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tree Visualization */}
      <Card>
        <CardContent className="p-0">
          <div style={{ width: "100%", height: "70vh" }}>
            <Tree
              data={treeData}
              orientation="vertical"
              translate={{ x: 600, y: 100 }}
              pathFunc="elbow"
              renderCustomNodeElement={renderCustomNode}
              separation={{ siblings: 1, nonSiblings: 1 }}
              nodeSize={{ x: 200, y: 120 }}
              pathClassFunc={() => "org-tree-path"}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
