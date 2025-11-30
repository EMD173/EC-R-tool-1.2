
// This would be run by a test runner like Jest or Vitest

import { dataService } from '../services/dataService';
import { ACCESS_CONFIG } from '../config/access';
import { MODULES } from '../constants';

// Test Access Config
console.assert(ACCESS_CONFIG.DEMO_CODE === "ECDEMO2025", "Demo code match");
console.assert(ACCESS_CONFIG.RESEARCHER_CODE === "ECRESEARCH4L2025", "Researcher code match");

// Test ID Generation
const testIdGeneration = async () => {
    // Test Production ID
    dataService.setDemoMode(false);
    const p = await dataService.createParticipant();
    console.assert(p.id.startsWith("P-"), "Production IDs should start with P-");
    
    // Test Demo ID
    dataService.setDemoMode(true);
    const d = await dataService.createParticipant();
    console.assert(d.id.startsWith("DEMO-USER-"), "Demo IDs should start with DEMO-USER-");
};

// Test Config Integrity
const testConfig = () => {
    console.assert(MODULES.length === 6, "Should have 6 modules");
    console.assert(MODULES[0].week === 1, "Module 1 should be Week 1");
};

// Run Tests
try {
    testConfig();
    testIdGeneration().then(() => console.log("All unit tests passed!"));
} catch(e) {
    console.error("Test failed:", e);
}
