import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Beaker, 
  Settings, 
  Database, 
  Droplets, 
  Info, 
  ChevronRight, 
  Download, 
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { calculateMix, type MixDesignInputs, type MixDesignResult } from '@/src/lib/aci-logic';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';

const INITIAL_INPUTS: MixDesignInputs = {
  targetStrength: 25,
  slump: "75-100",
  maxAggregateSize: 19,
  isAirEntrained: false,
  exposureCondition: 'mild',
  finenessModulus: 2.8,
  dryRoddedUnitWeightCA: 1600,
  specificGravityCement: 3.15,
  specificGravityCA: 2.65,
  specificGravityFA: 2.60,
  absorptionCA: 1.0,
  absorptionFA: 1.5,
  moistureCA: 2.0,
  moistureFA: 4.0,
};

export default function App() {
  const [inputs, setInputs] = useState<MixDesignInputs>(INITIAL_INPUTS);

  const result = useMemo(() => {
    try {
      return calculateMix(inputs);
    } catch (e) {
      console.error(e);
      return null;
    }
  }, [inputs]);

  const handleInputChange = (key: keyof MixDesignInputs, value: any) => {
    setInputs(prev => ({ ...prev, [key]: value }));
  };

  const resetInputs = () => setInputs(INITIAL_INPUTS);

  return (
    <div className="min-h-screen technical-grid flex flex-col">
      {/* Header */}
      <header className="border-b border-border/50 bg-background/80 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <Beaker className="text-primary-foreground w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight">ACI 211.1 DESIGNER</h1>
              <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-widest">Standard Practice for Selecting Proportions</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={resetInputs} className="h-8 gap-2">
              <RefreshCw className="w-3.5 h-3.5" />
              Reset
            </Button>
            <Button size="sm" className="h-8 gap-2">
              <Download className="w-3.5 h-3.5" />
              Export PDF
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-12 gap-8">
          
          {/* Left Column: Inputs */}
          <div className="lg:col-span-5 space-y-6">
            <section className="space-y-4">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <Settings className="w-4 h-4" />
                <h2 className="text-xs font-bold uppercase tracking-wider">Design Requirements</h2>
              </div>
              
              <Card className="border-border/50 bg-card/50">
                <CardContent className="pt-6 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="strength">Target Strength (MPa)</Label>
                      <Input 
                        id="strength" 
                        type="number" 
                        value={inputs.targetStrength} 
                        onChange={(e) => handleInputChange('targetStrength', Number(e.target.value))}
                        className="font-mono"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="slump">Slump Range (mm)</Label>
                      <Select value={inputs.slump} onValueChange={(v) => handleInputChange('slump', v)}>
                        <SelectTrigger className="font-mono">
                          <SelectValue placeholder="Select slump" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="25-50">25 - 50 mm</SelectItem>
                          <SelectItem value="75-100">75 - 100 mm</SelectItem>
                          <SelectItem value="150-175">150 - 175 mm</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="msa">Max Aggregate Size (mm)</Label>
                      <Select value={String(inputs.maxAggregateSize)} onValueChange={(v) => handleInputChange('maxAggregateSize', Number(v))}>
                        <SelectTrigger className="font-mono">
                          <SelectValue placeholder="Select MSA" />
                        </SelectTrigger>
                        <SelectContent>
                          {[9.5, 12.5, 19, 25, 37.5, 50, 75, 150].map(size => (
                            <SelectItem key={size} value={String(size)}>{size} mm</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="air">Air Entrainment</Label>
                      <Select value={inputs.isAirEntrained ? "yes" : "no"} onValueChange={(v) => handleInputChange('isAirEntrained', v === "yes")}>
                        <SelectTrigger className="font-mono">
                          <SelectValue placeholder="Air entrained?" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="no">Non-Air Entrained</SelectItem>
                          <SelectItem value="yes">Air Entrained</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {inputs.isAirEntrained && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="space-y-2"
                    >
                      <Label htmlFor="exposure">Exposure Condition</Label>
                      <Select value={inputs.exposureCondition} onValueChange={(v: any) => handleInputChange('exposureCondition', v)}>
                        <SelectTrigger className="font-mono">
                          <SelectValue placeholder="Exposure" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="mild">Mild Exposure</SelectItem>
                          <SelectItem value="moderate">Moderate Exposure</SelectItem>
                          <SelectItem value="severe">Severe Exposure</SelectItem>
                        </SelectContent>
                      </Select>
                    </motion.div>
                  )}
                </CardContent>
              </Card>
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <Database className="w-4 h-4" />
                <h2 className="text-xs font-bold uppercase tracking-wider">Material Properties</h2>
              </div>
              
              <Card className="border-border/50 bg-card/50">
                <CardContent className="pt-6 space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest border-l-2 border-primary pl-2">Aggregate Characteristics</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Fineness Modulus (FA)</Label>
                        <Input 
                          type="number" step="0.1"
                          value={inputs.finenessModulus} 
                          onChange={(e) => handleInputChange('finenessModulus', Number(e.target.value))}
                          className="font-mono"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Dry Rodded Unit Wt (kg/m³)</Label>
                        <Input 
                          type="number"
                          value={inputs.dryRoddedUnitWeightCA} 
                          onChange={(e) => handleInputChange('dryRoddedUnitWeightCA', Number(e.target.value))}
                          className="font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest border-l-2 border-primary pl-2">Specific Gravity (SSD)</h3>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Cement</Label>
                        <Input 
                          type="number" step="0.01"
                          value={inputs.specificGravityCement} 
                          onChange={(e) => handleInputChange('specificGravityCement', Number(e.target.value))}
                          className="font-mono"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Coarse</Label>
                        <Input 
                          type="number" step="0.01"
                          value={inputs.specificGravityCA} 
                          onChange={(e) => handleInputChange('specificGravityCA', Number(e.target.value))}
                          className="font-mono"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Fine</Label>
                        <Input 
                          type="number" step="0.01"
                          value={inputs.specificGravityFA} 
                          onChange={(e) => handleInputChange('specificGravityFA', Number(e.target.value))}
                          className="font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>

            <section className="space-y-4">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <Droplets className="w-4 h-4" />
                <h2 className="text-xs font-bold uppercase tracking-wider">Moisture & Absorption</h2>
              </div>
              
              <Card className="border-border/50 bg-card/50">
                <CardContent className="pt-6">
                  <div className="grid grid-cols-2 gap-x-8 gap-y-4">
                    <div className="space-y-4">
                      <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Coarse Aggregate</h3>
                      <div className="space-y-2">
                        <Label>Absorption (%)</Label>
                        <Input 
                          type="number" step="0.1"
                          value={inputs.absorptionCA} 
                          onChange={(e) => handleInputChange('absorptionCA', Number(e.target.value))}
                          className="font-mono"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Moisture (%)</Label>
                        <Input 
                          type="number" step="0.1"
                          value={inputs.moistureCA} 
                          onChange={(e) => handleInputChange('moistureCA', Number(e.target.value))}
                          className="font-mono"
                        />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <h3 className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Fine Aggregate</h3>
                      <div className="space-y-2">
                        <Label>Absorption (%)</Label>
                        <Input 
                          type="number" step="0.1"
                          value={inputs.absorptionFA} 
                          onChange={(e) => handleInputChange('absorptionFA', Number(e.target.value))}
                          className="font-mono"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Moisture (%)</Label>
                        <Input 
                          type="number" step="0.1"
                          value={inputs.moistureFA} 
                          onChange={(e) => handleInputChange('moistureFA', Number(e.target.value))}
                          className="font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </section>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <Info className="w-4 h-4" />
              <h2 className="text-xs font-bold uppercase tracking-wider">Design Output</h2>
            </div>

            <AnimatePresence mode="wait">
              {result ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <Card className="border-primary/20 bg-primary/5 overflow-hidden">
                    <div className="bg-primary/10 px-6 py-3 border-b border-primary/20 flex justify-between items-center">
                      <span className="text-xs font-bold uppercase tracking-widest text-primary">Calculated Mix Proportions</span>
                      <span className="text-[10px] font-mono opacity-70">Per 1 m³ of Concrete</span>
                    </div>
                    <CardContent className="p-0">
                      <Table>
                        <TableHeader>
                          <TableRow className="hover:bg-transparent border-border/50">
                            <TableHead className="w-[200px]">Material</TableHead>
                            <TableHead className="text-right">Weight (kg)</TableHead>
                            <TableHead className="text-right">Adjusted (kg)</TableHead>
                            <TableHead className="text-right">Volume (m³)</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          <TableRow className="border-border/50">
                            <TableCell className="font-medium">Water</TableCell>
                            <TableCell className="text-right font-mono">{result.water.toFixed(1)}</TableCell>
                            <TableCell className="text-right font-mono text-primary font-bold">{result.adjustedWater.toFixed(1)}</TableCell>
                            <TableCell className="text-right font-mono text-muted-foreground">{(result.water/1000).toFixed(3)}</TableCell>
                          </TableRow>
                          <TableRow className="border-border/50">
                            <TableCell className="font-medium">Cement</TableCell>
                            <TableCell className="text-right font-mono">{result.cement.toFixed(1)}</TableCell>
                            <TableCell className="text-right font-mono text-primary font-bold">{result.cement.toFixed(1)}</TableCell>
                            <TableCell className="text-right font-mono text-muted-foreground">{(result.cement/(inputs.specificGravityCement*1000)).toFixed(3)}</TableCell>
                          </TableRow>
                          <TableRow className="border-border/50">
                            <TableCell className="font-medium">Coarse Aggregate</TableCell>
                            <TableCell className="text-right font-mono">{result.coarseAggregate.toFixed(1)}</TableCell>
                            <TableCell className="text-right font-mono text-primary font-bold">{result.adjustedCA.toFixed(1)}</TableCell>
                            <TableCell className="text-right font-mono text-muted-foreground">{(result.coarseAggregate/(inputs.specificGravityCA*1000)).toFixed(3)}</TableCell>
                          </TableRow>
                          <TableRow className="border-border/50">
                            <TableCell className="font-medium">Fine Aggregate</TableCell>
                            <TableCell className="text-right font-mono">{result.fineAggregate.toFixed(1)}</TableCell>
                            <TableCell className="text-right font-mono text-primary font-bold">{result.adjustedFA.toFixed(1)}</TableCell>
                            <TableCell className="text-right font-mono text-muted-foreground">{(result.fineAggregate/(inputs.specificGravityFA*1000)).toFixed(3)}</TableCell>
                          </TableRow>
                          <TableRow className="bg-muted/30 border-t-2 border-border">
                            <TableCell className="font-bold">TOTAL</TableCell>
                            <TableCell className="text-right font-mono font-bold">{result.totalWeight.toFixed(1)}</TableCell>
                            <TableCell className="text-right font-mono font-bold text-primary">{(result.adjustedWater + result.cement + result.adjustedCA + result.adjustedFA).toFixed(1)}</TableCell>
                            <TableCell className="text-right font-mono font-bold">{(1.0 - result.airContent/100).toFixed(3)}</TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </CardContent>
                  </Card>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <Card className="border-border/50 bg-card/50">
                      <CardHeader className="p-4 pb-2">
                        <CardDescription className="text-[10px] uppercase tracking-wider">W/C Ratio</CardDescription>
                        <CardTitle className="text-2xl font-mono">{(result.water / result.cement).toFixed(2)}</CardTitle>
                      </CardHeader>
                    </Card>
                    <Card className="border-border/50 bg-card/50">
                      <CardHeader className="p-4 pb-2">
                        <CardDescription className="text-[10px] uppercase tracking-wider">Air Content</CardDescription>
                        <CardTitle className="text-2xl font-mono">{result.airContent.toFixed(1)}%</CardTitle>
                      </CardHeader>
                    </Card>
                    <Card className="border-border/50 bg-card/50">
                      <CardHeader className="p-4 pb-2">
                        <CardDescription className="text-[10px] uppercase tracking-wider">C:FA:CA Ratio</CardDescription>
                        <CardTitle className="text-lg font-mono">1 : {(result.fineAggregate/result.cement).toFixed(2)} : {(result.coarseAggregate/result.cement).toFixed(2)}</CardTitle>
                      </CardHeader>
                    </Card>
                  </div>

                  <Card className="border-border/50 bg-card/50">
                    <CardHeader>
                      <CardTitle className="text-sm font-bold flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-500" />
                        Design Notes & Adjustments
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="text-xs text-muted-foreground space-y-2 leading-relaxed">
                      <p>• The mixing water has been adjusted by <span className="text-foreground font-mono">{(result.water - result.adjustedWater).toFixed(1)} kg</span> based on aggregate moisture and absorption.</p>
                      <p>• Fine aggregate was calculated using the <span className="text-foreground font-bold">Weight Method</span> (Absolute Volume) to ensure exactly 1.0 m³ yield.</p>
                      <p>• Target compressive strength of <span className="text-foreground font-mono">{inputs.targetStrength} MPa</span> was used to interpolate the W/C ratio from ACI Table 6.3.4(a).</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ) : (
                <div className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-border rounded-xl text-muted-foreground">
                  <AlertCircle className="w-8 h-8 mb-2 opacity-20" />
                  <p className="text-sm">Invalid parameters. Please check inputs.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <footer className="border-t border-border/50 bg-background/50 py-6">
        <div className="container mx-auto px-4 text-center">
          <p className="text-[10px] font-mono text-muted-foreground uppercase tracking-[0.2em]">
            Developed for Civil Engineering Students • Based on ACI 211.1-91 Standard
          </p>
        </div>
      </footer>
    </div>
  );
}

