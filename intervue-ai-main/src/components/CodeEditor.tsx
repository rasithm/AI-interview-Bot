import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Copy } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

interface CodeEditorProps {
  problem?: string;
  initialCode?: string;
  language?: string;
}

const CodeEditor = ({ 
  problem = "Two Sum", 
  initialCode = `function twoSum(nums, target) {
    // Write your solution here
    
}`,
  language = "JavaScript" 
}: CodeEditorProps) => {
  const [code, setCode] = useState(initialCode);
  const [output, setOutput] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const { toast } = useToast();

  const runCode = () => {
    setIsRunning(true);
    // Simulate code execution
    setTimeout(() => {
      setOutput(`Running ${problem}...
Input: nums = [2,7,11,15], target = 9
Output: [0,1]
Explanation: nums[0] + nums[1] = 2 + 7 = 9

✓ Test case passed!`);
      setIsRunning(false);
      toast({
        title: "Code executed successfully",
        description: "Test case passed!",
      });
    }, 1500);
  };

  const copyCode = () => {
    navigator.clipboard.writeText(code);
    toast({
      title: "Code copied",
      description: "Code copied to clipboard",
    });
  };

  return (
    <div className="space-y-4">
      {/* Problem Statement */}
      <div className="glass rounded-lg p-4">
        <h4 className="font-semibold text-foreground mb-2">Problem: {problem}</h4>
        <p className="text-sm text-muted-foreground mb-3">
          Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.
        </p>
        <div className="text-xs text-muted-foreground">
          <p><strong>Example:</strong> Input: nums = [2,7,11,15], target = 9</p>
          <p><strong>Output:</strong> [0,1]</p>
        </div>
      </div>

      {/* Code Editor */}
      <div className="glass rounded-lg overflow-hidden">
        <div className="flex items-center justify-between p-3 border-b border-white/10">
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="text-xs">{language}</Badge>
            <Badge variant="outline" className="text-xs">Easy</Badge>
          </div>
          <div className="flex items-center space-x-2">
            <Button size="sm" variant="ghost" onClick={copyCode}>
              <Copy className="w-4 h-4" />
            </Button>
            <Button 
              size="sm" 
              onClick={runCode}
              disabled={isRunning}
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {isRunning ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Running
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 mr-2" />
                  Run Code
                </>
              )}
            </Button>
          </div>
        </div>
        
        <div className="relative">
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full h-64 p-4 font-mono text-sm text-foreground bg-transparent resize-none focus:outline-none"
            placeholder="Write your code here..."
          />
        </div>
      </div>

      {/* Output */}
      {output && (
        <div className="glass rounded-lg p-4">
          <h4 className="font-semibold text-foreground mb-2 flex items-center">
            <Play className="w-4 h-4 mr-2 text-green-500" />
            Output
          </h4>
          <pre className="text-sm text-muted-foreground whitespace-pre-wrap font-mono">
            {output}
          </pre>
        </div>
      )}
    </div>
  );
};

export default CodeEditor;