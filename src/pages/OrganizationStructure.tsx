"use client";
import { useState } from "react";
import Tree from "react-d3-tree";
import {
  ChevronDown,
  ChevronRight,
  Building2,
  ZoomIn,
  ZoomOut,
  RotateCw,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useScrollToTop } from "@/hooks/useScrollToTop";

const treeData = [
  {
    name: "Company ADC",
    children: [
      {
            name: "ABM1",
            children: [{ name: "MR1" }, { name: "MR2" }, { name: "MR3" }],
          },
          {
            name: "ABM2",
            children: [{ name: "MR4" }, { name: "MR5" }],
          },
        
      
          {
            name: "ABM3",
            children: [{ name: "MR6" }, { name: "MR7" }],
          },

    ],
  },
];

const renderCustomNode = ({ nodeDatum, toggleNode }: any) => {
  const isParent = nodeDatum.children || nodeDatum._children;

  return (
    <g>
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
  const [zoom, setZoom] = useState(1); 
  const ZOOM_STEP = 0.2;
  const MIN_ZOOM = 0.4;
  const MAX_ZOOM = 2.5;
  const handleZoomIn = () =>
    setZoom((z) => Math.min(MAX_ZOOM, Number((z + ZOOM_STEP).toFixed(2))));
  const handleZoomOut = () =>
    setZoom((z) => Math.max(MIN_ZOOM, Number((z - ZOOM_STEP).toFixed(2))));
  const handleZoomReset = () => setZoom(1);

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl font-semibold text-foreground flex items-center gap-3">
            <Building2 className="h-8 w-8 text-primary" />
            Organization Structure
          </h1>
          <p className="text-muted-foreground mt-2 text-sm">
            View the hierarchical structure of your organization
          </p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Hierarchy Legend</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-6">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-primary" />
              <span className="text-sm text-muted-foreground">Company</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-blue-500" />
              <span className="text-sm text-muted-foreground">
                ZM - Zonal Manager
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-green-500" />
              <span className="text-sm text-muted-foreground">
                ABM - Area Business Manager
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-purple-500" />
              <span className="text-sm text-muted-foreground">
                MR - Medical Representative
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
      <Card>
        <div className="flex items-center justify-end gap-2 px-4 pt-4">
          <button
            type="button"
            onClick={handleZoomOut}
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-2 py-1 text-sm hover:bg-accent"
          >
            <ZoomOut className="h-4 w-4 mr-1" />
            -
          </button>
          <button
            type="button"
            onClick={handleZoomIn}
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-2 py-1 text-sm hover:bg-accent"
          >
            <ZoomIn className="h-4 w-4 mr-1" />
            +
          </button>
          <button
            type="button"
            onClick={handleZoomReset}
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-2 py-1 text-xs text-muted-foreground hover:bg-accent"
          >
            <RotateCw className="h-3 w-3 mr-1" />
            Reset
          </button>
          <span className="ml-2 text-xs text-muted-foreground">
            {Math.round(zoom * 100)}%
          </span>
        </div>
        <CardContent className="p-0">
  <div
    style={{
      width: "100%",
      height: "70vh",
      overflow: "auto",
    }}
  >
    <div
      style={{
        width: `${100 / zoom}%`,
        height: `${100 / zoom}%`,
        transform: `scale(${zoom})`,
        transformOrigin: "top left",
      }}
    >
      <Tree
        data={treeData}
        orientation="vertical"
        translate={{ x: 600, y: 100 }}
        pathFunc="elbow"
        renderCustomNodeElement={renderCustomNode}
        separation={{ siblings: 1, nonSiblings: 1 }}
        nodeSize={{ x: 200, y: 120 }}
        pathClassFunc={() => "org-tree-path"}
        zoomable={false}
      />
    </div>
  </div>
</CardContent>
      </Card>
    </div>
  );
}
